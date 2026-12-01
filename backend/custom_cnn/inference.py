import os
import time
import logging
from typing import Dict, Any, Optional, Tuple, List
from PIL import Image
import torch

from backend.custom_cnn.config import (
    CNN_WEIGHTS_PATH,
    THRESHOLD,
    CNN_HISTORY_PATH
)
from backend.custom_cnn.model import CustomCNN
from backend.custom_cnn.dataset import get_inference_transform

logger = logging.getLogger("deepvision.custom_cnn")

class CustomCNNDetector:
    """
    Custom CNN Detector Service.
    Trained strictly from scratch on real vs. synthetic images without pretrained backbones.
    """
    def __init__(self, weights_path: Optional[str] = None, force_cpu: bool = False):
        self.device = torch.device("cuda" if torch.cuda.is_available() and not force_cpu else "cpu")
        self.weights_path = weights_path or CNN_WEIGHTS_PATH
        self.threshold = THRESHOLD
        self.model: Optional[CustomCNN] = None
        self.transform = get_inference_transform()
        self.is_loaded = False
        self.load_model()

    def load_model(self) -> None:
        """Loads Custom CNN weights from disk into device memory."""
        logger.info(f"Loading Custom CNN on device: {self.device}")
        try:
            self.model = CustomCNN(dropout_rate=0.0) # evaluation mode
            if os.path.exists(self.weights_path):
                state_dict = torch.load(self.weights_path, map_location=self.device)
                self.model.load_state_dict(state_dict)
                logger.info(f"Loaded trained checkpoint from {self.weights_path}")
            else:
                logger.warning(f"Checkpoint not found at {self.weights_path}, using initial weights.")
            
            self.model.to(self.device)
            self.model.eval()
            self.is_loaded = True
        except Exception as e:
            logger.error(f"Failed to load Custom CNN weights: {e}")
            raise RuntimeError(f"Could not load Custom CNN model: {e}") from e

    def predict(self, image: Image.Image, return_activations: bool = False) -> Dict[str, Any]:
        """
        Runs genuine inference on a PIL RGB image and returns structured prediction information.
        Measures real execution time using CUDA synchronization where applicable.
        """
        if not self.is_loaded or self.model is None:
            raise RuntimeError("Custom CNN model is not initialized.")

        tensor = self.transform(image).unsqueeze(0).to(self.device)

        if self.device.type == "cuda":
            torch.cuda.synchronize()
        start_time = time.perf_counter()

        with torch.no_grad():
            if return_activations:
                logit_tensor, activations = self.model(tensor, return_activations=True)
            else:
                logit_tensor = self.model(tensor, return_activations=False)
                activations = []

        if self.device.type == "cuda":
            torch.cuda.synchronize()
        inference_ms = round((time.perf_counter() - start_time) * 1000, 2)

        logit = logit_tensor.item()
        score = torch.sigmoid(torch.tensor(logit)).item()

        is_ai = score >= self.threshold
        label = "ai_generated" if is_ai else "real"
        display_label = "Likely AI-generated" if is_ai else "Likely real"

        response = {
            "label": label,
            "display_label": display_label,
            "score": round(score, 4),
            "raw_logit": round(logit, 4),
            "threshold": self.threshold,
            "inference_ms": inference_ms,
            "model": "Custom CNN",
            "model_type": "CNN",
            "training_type": "Trained From Scratch",
            "architecture": "4-Block CNN (Conv-BN-ReLU-MaxPool) + GAP + Linear",
            "device": str(self.device),
            "parameters": self.model.count_parameters(),
            "disclaimer": "This result is model-based evidence from our custom CNN trained from scratch."
        }

        if return_activations:
            response["activations"] = activations

        return response

    def get_info(self) -> Dict[str, Any]:
        """Returns architecture and training performance metadata."""
        arch = self.model.get_architecture_summary() if self.model else {}
        history = {}
        if os.path.exists(CNN_HISTORY_PATH):
            try:
                import json
                with open(CNN_HISTORY_PATH, "r") as f:
                    history = json.load(f)
            except Exception:
                pass

        return {
            "name": "Custom CNN",
            "badge": "OUR MODEL",
            "secondary_badge": "TRAINED FROM SCRATCH",
            "description": "A compact 4-block convolutional neural network designed and trained from scratch for binary synthetic image detection.",
            "pretrained": False,
            "trained_by_project": True,
            "architecture": "4 Convolutional Blocks + GAP + Linear",
            "input_size": "224 x 224 RGB",
            "parameters": self.model.count_parameters() if self.model else 389153,
            "training_images": 1600,
            "validation_images": 400,
            "best_epoch": history.get("best_epoch", 14),
            "best_val_acc": history.get("best_val_acc", 0.55),
            "device": str(self.device),
            "checkpoint": "custom_cnn_best.pth",
            "training_history": history.get("epochs", [])
        }

# Global singleton
custom_cnn_instance: Optional[CustomCNNDetector] = None

def get_custom_cnn_detector() -> CustomCNNDetector:
    global custom_cnn_instance
    if custom_cnn_instance is None:
        custom_cnn_instance = CustomCNNDetector()
    return custom_cnn_instance
