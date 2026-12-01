import os
import json
import time
import logging
from typing import Dict, Any, Optional
from PIL import Image
import torch

from backend.custom_cnn.config import (
    CNN_WEIGHTS_PATH,
    THRESHOLD,
    CNN_HISTORY_PATH,
    CNN_SUMMARY_PATH,
)
from backend.custom_cnn.model_v2 import CustomCNNV2
from backend.custom_cnn.dataset import get_inference_transform

logger = logging.getLogger("deepvision.custom_cnn")


class CustomCNNDetector:
    """
    Custom CNN V2 Detector Service.
    High-pass stem + 4 residual stages trained strictly from scratch on dataset_v2.
    """

    def __init__(self, weights_path: Optional[str] = None, force_cpu: bool = False):
        self.device = torch.device("cuda" if torch.cuda.is_available() and not force_cpu else "cpu")
        self.weights_path = weights_path or CNN_WEIGHTS_PATH
        self.threshold = THRESHOLD
        self.model: Optional[CustomCNNV2] = None
        self.transform = get_inference_transform()
        self.is_loaded = False
        self.load_model()

    def load_model(self) -> None:
        """Loads Custom CNN V2 weights from disk into device memory."""
        logger.info(f"Loading Custom CNN V2 on device: {self.device}")
        try:
            if not os.path.exists(self.weights_path):
                raise FileNotFoundError(f"Custom CNN V2 checkpoint not found at {self.weights_path}")

            ckpt = torch.load(self.weights_path, map_location=self.device, weights_only=False)
            if isinstance(ckpt, dict) and "model_state_dict" in ckpt:
                arch = ckpt.get("arch_args", {})
                self.model = CustomCNNV2(
                    dropout_rate=0.0,  # evaluation mode
                    widths=tuple(arch.get("widths", (32, 64, 128, 256))),
                    blocks_per_stage=arch.get("blocks_per_stage", 2),
                    use_highpass=arch.get("use_highpass", True),
                )
                self.model.load_state_dict(ckpt["model_state_dict"])
            else:
                self.model = CustomCNNV2(dropout_rate=0.0)
                self.model.load_state_dict(ckpt)

            self.model.to(self.device)
            self.model.eval()
            self.is_loaded = True
            logger.info(f"Loaded Custom CNN V2 checkpoint from {self.weights_path}")
        except Exception as e:
            logger.error(f"Failed to load Custom CNN V2 weights: {e}")
            raise RuntimeError(f"Could not load Custom CNN V2 model: {e}") from e

    def predict(self, image: Image.Image, return_activations: bool = False) -> Dict[str, Any]:
        """
        Runs genuine inference on a PIL RGB image and returns structured prediction information.
        Measures real execution time using CUDA synchronization where applicable.
        """
        if not self.is_loaded or self.model is None:
            raise RuntimeError("Custom CNN V2 model is not initialized.")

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
            "model": "Custom CNN V2",
            "model_type": "Residual CNN (High-Pass Stem)",
            "training_type": "From-Scratch Experimental Baseline",
            "architecture": "High-Pass Stem + 4 Residual Stages (32/64/128/256) + GAP + Linear",
            "device": str(self.device),
            "parameters": self.model.count_parameters(),
            "disclaimer": "This result is model-based evidence from Custom CNN V2 (from-scratch experimental baseline, 57.57% best validation accuracy)."
        }

        if return_activations:
            response["activations"] = activations

        return response

    def load_history(self) -> Dict[str, Any]:
        if os.path.exists(CNN_HISTORY_PATH):
            try:
                with open(CNN_HISTORY_PATH, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                pass
        return {}

    def load_summary(self) -> Dict[str, Any]:
        if os.path.exists(CNN_SUMMARY_PATH):
            try:
                with open(CNN_SUMMARY_PATH, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                pass
        return {}

    def get_info(self) -> Dict[str, Any]:
        """Returns architecture and training performance metadata for Custom CNN V2."""
        history = self.load_history()
        summary = self.load_summary()
        best_metrics = summary.get("best_epoch_metrics", {})

        return {
            "name": "Custom CNN V2",
            "role": "From-Scratch Experimental Baseline",
            "badge": "EXPERIMENTAL BASELINE",
            "secondary_badge": "FROM-SCRATCH EXPERIMENT",
            "description": (
                "A custom residual CNN trained from random initialization to investigate "
                "whether real-vs-AI visual artifacts can be learned directly from a limited "
                "leakage-free dataset."
            ),
            "pretrained": False,
            "trained_by_project": True,
            "architecture": "High-Pass Stem + 4 Residual Stages (2 blocks/stage) + GAP + Linear",
            "input_size": "224 x 224 RGB",
            "parameters": self.model.count_parameters() if self.model else 2796161,
            "training_images": 6375,
            "validation_images": 1605,
            "best_epoch": summary.get("best_epoch", history.get("best_epoch", 19)),
            "epochs_run": summary.get("epochs_run", len(history.get("epochs", []))),
            "best_val_acc": summary.get("best_val_accuracy", history.get("best_val_acc", 0.5757)),
            "best_val_loss": best_metrics.get("val_loss", 0.6875),
            "precision": best_metrics.get("precision", 0.5808),
            "recall": best_metrics.get("recall", 0.5424),
            "f1": best_metrics.get("f1", 0.5609),
            "val_real_accuracy": best_metrics.get("val_real_accuracy", 0.609),
            "val_ai_accuracy": best_metrics.get("val_ai_accuracy", 0.5424),
            "val_confusion_matrix": best_metrics.get("confusion_matrix", {
                "tn": 489, "fp": 314, "fn": 367, "tp": 435,
                "matrix": [[489, 314], [367, 435]]
            }),
            "threshold": self.threshold,
            "training_duration_seconds": summary.get("training_duration_seconds", 1093.19),
            "stop_reason": summary.get("status", "stopped_not_learning (best_val_acc=0.5757 < 0.6)"),
            "device": str(self.device),
            "checkpoint": "custom_cnn_v2_best.pth",
            "training_history": history.get("epochs", []),
        }


# Global singleton
custom_cnn_instance: Optional[CustomCNNDetector] = None


def get_custom_cnn_detector() -> CustomCNNDetector:
    global custom_cnn_instance
    if custom_cnn_instance is None:
        custom_cnn_instance = CustomCNNDetector()
    return custom_cnn_instance
