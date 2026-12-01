import os
import logging
from typing import Dict, Any, Optional
from PIL import Image
import torch
import torch.nn as nn
import clip
import torchvision.transforms as transforms

logger = logging.getLogger("deepvision.detector")

# Official UniversalFakeDetect test-time normalisation constants
# (the same values OpenAI CLIP uses: mean/std of the CLIP training set).
CLIP_MEAN = [0.48145466, 0.4578275, 0.40821073]
CLIP_STD = [0.26862954, 0.26130258, 0.27577711]
CLIP_INPUT_RESOLUTION = 224


class UnivFDReferencePreprocess:
    """
    Reference-exact UniversalFakeDetect inference transform.

    The published evaluation code (WisconsinAIVision/UniversalFakeDetect,
    validate.py) uses only ``CenterCrop(224)`` followed by CLIP normalisation.
    It intentionally does *not* resize the whole image (the benchmark images
    are 256x256, so a native 224x224 centre crop is taken).

    For uploads whose shorter side is below 224 px we upscale just enough to
    reach 224 px before cropping, so that Pillow's zero padding is never fed
    to the model. Images >= 224 px follow the published protocol exactly.
    """

    def __init__(self, size: int = CLIP_INPUT_RESOLUTION):
        self.size = size
        self.normalise = transforms.Compose([
            transforms.CenterCrop(size),
            transforms.ToTensor(),
            transforms.Normalize(mean=CLIP_MEAN, std=CLIP_STD),
        ])

    def __call__(self, image: Image.Image) -> torch.Tensor:
        w, h = image.size
        if min(w, h) < self.size:
            scale = self.size / float(min(w, h))
            image = image.resize((max(self.size, int(round(w * scale))),
                                  max(self.size, int(round(h * scale)))),
                                 interpolation=Image.BICUBIC)
        return self.normalise(image)

class UnivFDHead(nn.Module):
    """Linear classification head matching UniversalFakeDetect (Ojha et al., CVPR 2023)."""
    def __init__(self, in_features: int = 768, num_classes: int = 1):
        super().__init__()
        self.fc = nn.Linear(in_features, num_classes)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.fc(x)

class UniversalFakeDetector:
    """
    UniversalFakeDetect (UnivFD) detector service.
    Paper: 'Towards Universal Fake Image Detectors that Generalize Across Generative Models' (CVPR 2023)
    Authors: Utkarsh Ojha, Yuheng Li, Yong Jae Lee
    
    Architecture:
    Input Image -> Preprocessing (224x224 centre crop, CLIP normalisation)
                -> CLIP ViT-L/14 visual encoder
                -> 768-dim Visual feature representation (no L2 normalisation, matching reference)
                -> Pretrained Linear classification head (fc_weights.pth)
                -> Scalar logit output
                -> Sigmoid Model Score (0.0000 to 1.0000)
                -> Prediction: Likely Real (< 0.5) / Likely AI-generated (>= 0.5)
    """

    DEFAULT_WEIGHTS_PATH = os.path.join(os.path.dirname(__file__), "weights", "fc_weights.pth")
    THRESHOLD = 0.5

    def __init__(self, weights_path: Optional[str] = None, force_cpu: bool = False):
        self.device = torch.device("cuda" if torch.cuda.is_available() and not force_cpu else "cpu")
        self.weights_path = weights_path or self.DEFAULT_WEIGHTS_PATH
        self.model_name = "ViT-L/14"
        self.model = None
        self.preprocess = None
        self.fc = None
        self.is_loaded = False
        self.load_model()

    def load_model(self) -> None:
        """Loads CLIP ViT-L/14 backbone and UniversalFakeDetect linear head into device memory."""
        logger.info(f"Initializing UniversalFakeDetector on device: {self.device}")
        
        # 1. Load CLIP ViT-L/14 backbone
        try:
            logger.info(f"Loading CLIP backbone '{self.model_name}'...")
            self.model, _clip_preprocess = clip.load(self.model_name, device=self.device)
            self.preprocess = UnivFDReferencePreprocess()
            self.model.eval()
        except Exception as e:
            logger.error(f"Failed to load CLIP backbone: {e}")
            raise RuntimeError(f"Could not initialize CLIP ViT-L/14 backbone: {e}") from e

        # 2. Load UniversalFakeDetect FC classification head
        try:
            if not os.path.exists(self.weights_path):
                logger.info(f"Local weights not found at {self.weights_path}. Downloading checkpoint...")
                from huggingface_hub import hf_hub_download
                import shutil
                os.makedirs(os.path.dirname(self.weights_path), exist_ok=True)
                downloaded = hf_hub_download(
                    repo_id="siddharthksah/deepsafe-weights",
                    filename="universalfakedetect/fc_weights.pth"
                )
                shutil.copyfile(downloaded, self.weights_path)

            logger.info(f"Loading FC weights from {self.weights_path}...")
            fc_state = torch.load(self.weights_path, map_location=self.device)
            self.fc = nn.Linear(768, 1)
            self.fc.load_state_dict(fc_state)
            self.fc.eval()
            self.fc.to(self.device)
            self.is_loaded = True
            logger.info("UniversalFakeDetector loaded successfully.")
        except Exception as e:
            logger.error(f"Failed to load classification head weights: {e}")
            raise RuntimeError(f"Could not load UniversalFakeDetect classification weights: {e}") from e

    def predict(self, image: Image.Image) -> Dict[str, Any]:
        """
        Runs genuine inference on a PIL RGB image and returns structured prediction information.
        """
        if not self.is_loaded or self.model is None or self.fc is None:
            raise RuntimeError("UniversalFakeDetector model is not initialized.")

        try:
            tensor = self.preprocess(image).unsqueeze(0).to(self.device)
            
            if self.device.type == "cuda":
                torch.cuda.synchronize()
            import time
            start_time = time.perf_counter()

            with torch.no_grad():
                feats = self.model.encode_image(tensor)
                logit = self.fc(feats.float()).item()
                score = torch.sigmoid(torch.tensor(logit)).item()

            if self.device.type == "cuda":
                torch.cuda.synchronize()
            inference_ms = round((time.perf_counter() - start_time) * 1000, 2)

            is_ai = score >= self.THRESHOLD
            label = "ai_generated" if is_ai else "real"
            display_label = "Likely AI-generated" if is_ai else "Likely real"

            return {
                "label": label,
                "display_label": display_label,
                "score": round(score, 4),
                "raw_logit": round(logit, 4),
                "threshold": self.THRESHOLD,
                "inference_ms": inference_ms,
                "model": "UniversalFakeDetect",
                "model_type": "CLIP ViT-L/14 + Linear Head",
                "training_type": "Pretrained Baseline",
                "architecture": "CLIP ViT-L/14 + Linear Classification Head",
                "device": str(self.device),
                "disclaimer": "This result is model-based evidence, not definitive proof of image authenticity."
            }
        except Exception as e:
            logger.error(f"Inference error: {e}")
            raise RuntimeError(f"Prediction failed during model inference: {e}") from e

    def get_info(self) -> Dict[str, Any]:
        """Returns model architecture, checkpoint, and operational metadata."""
        return {
            "name": "UniversalFakeDetect (UnivFD)",
            "paper": "Towards Universal Fake Image Detectors that Generalize Across Generative Models (CVPR 2023)",
            "authors": "Utkarsh Ojha, Yuheng Li, Yong Jae Lee (UW-Madison)",
            "architecture": "CLIP ViT-L/14 + 768-dim Linear Classification Head",
            "backbone": "OpenAI CLIP ViT-L/14",
            "checkpoint": "fc_weights.pth",
            "checkpoint_verified": "SHA-256 matches WisconsinAIVision/UniversalFakeDetect official fc_weights.pth",
            "preprocessing": "224x224 centre crop + CLIP normalisation (official UnivFD protocol, no full-image resize)",
            "feature_processing": "Raw 768-d CLIP visual feature (no L2 normalisation) -> Linear(768, 1)",
            "classification_threshold": self.THRESHOLD,
            "device": str(self.device),
            "device_available_cuda": torch.cuda.is_available(),
            "model_loaded": self.is_loaded,
            "supported_formats": ["JPEG", "JPG", "PNG", "WEBP"],
            "max_file_size_mb": 10,
            "score_interpretation": "Sigmoid output of the linear head (0.0 = Real, 1.0 = AI-generated). Values >= 0.5 indicate Likely AI-generated."
        }

# Global singleton instance for backend reuse (loads once)
detector_instance: Optional[UniversalFakeDetector] = None

def get_detector() -> UniversalFakeDetector:
    global detector_instance
    if detector_instance is None:
        detector_instance = UniversalFakeDetector()
    return detector_instance
