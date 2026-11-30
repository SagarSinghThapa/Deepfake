import os
import json
import logging
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from PIL import Image
from sklearn.metrics import confusion_matrix, accuracy_score, precision_score, recall_score, f1_score

from backend.detector import get_detector
from backend.preprocessing import load_and_validate_image

logger = logging.getLogger("deepvision.evaluation")

DATASET_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "dataset")
RESULTS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "results")
RESULTS_FILE = os.path.join(RESULTS_DIR, "evaluation.json")

def run_evaluation() -> Dict[str, Any]:
    """
    Evaluates the UniversalFakeDetect model on the 20-image benchmark dataset
    (exactly 10 real images and 10 AI-generated images).
    
    Returns real, calculated metrics and saves them to results/evaluation.json.
    """
    detector = get_detector()
    metadata_path = os.path.join(DATASET_DIR, "metadata.json")
    
    if not os.path.exists(metadata_path):
        raise FileNotFoundError(f"Dataset metadata file not found at {metadata_path}")

    with open(metadata_path, "r", encoding="utf-8") as f:
        meta_items = json.load(f)

    real_dir = os.path.join(DATASET_DIR, "real")
    ai_dir = os.path.join(DATASET_DIR, "ai")

    if not os.path.exists(real_dir) or not os.path.exists(ai_dir):
        raise FileNotFoundError("Evaluation dataset is incomplete: real or ai directory missing.")

    # Sort items deterministically
    meta_dict = {item["filename"]: item for item in meta_items}

    # Verify exactly 10 real and 10 AI
    real_files = sorted([f for f in os.listdir(real_dir) if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))])
    ai_files = sorted([f for f in os.listdir(ai_dir) if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))])

    if len(real_files) != 10 or len(ai_files) != 10:
        raise ValueError(
            f"Evaluation dataset is incomplete. Expected 10 real and 10 AI-generated images, "
            f"found {len(real_files)} real and {len(ai_files)} AI images."
        )

    results_list: List[Dict[str, Any]] = []
    y_true_binary: List[int] = []
    y_pred_binary: List[int] = []

    # 1. Process 10 Real Images
    for filename in real_files:
        filepath = os.path.join(real_dir, filename)
        with open(filepath, "rb") as f:
            img = load_and_validate_image(f.read())
        
        pred = detector.predict(img)
        ground_truth = "real"
        is_correct = (pred["label"] == ground_truth)

        y_true_binary.append(0)  # 0 = real
        y_pred_binary.append(1 if pred["label"] == "ai_generated" else 0)

        meta = meta_dict.get(filename, {})
        results_list.append({
            "filename": filename,
            "folder": "dataset/real",
            "ground_truth": ground_truth,
            "ground_truth_label": "REAL",
            "predicted_label": pred["label"],
            "display_prediction": "REAL" if pred["label"] == "real" else "AI",
            "display_label": pred["display_label"],
            "model_score": pred["score"],
            "raw_logit": pred["raw_logit"],
            "is_correct": is_correct,
            "result_status": "Correct" if is_correct else "Incorrect",
            "subject": meta.get("subject", "general"),
            "category": meta.get("category", "photograph"),
            "generator": meta.get("generator", "N/A (authentic photograph)"),
            "source": meta.get("source", "Standard benchmark")
        })

    # 2. Process 10 AI-generated Images
    for filename in ai_files:
        filepath = os.path.join(ai_dir, filename)
        with open(filepath, "rb") as f:
            img = load_and_validate_image(f.read())
        
        pred = detector.predict(img)
        ground_truth = "ai_generated"
        is_correct = (pred["label"] == ground_truth)

        y_true_binary.append(1)  # 1 = AI-generated
        y_pred_binary.append(1 if pred["label"] == "ai_generated" else 0)

        meta = meta_dict.get(filename, {})
        results_list.append({
            "filename": filename,
            "folder": "dataset/ai",
            "ground_truth": ground_truth,
            "ground_truth_label": "AI",
            "predicted_label": pred["label"],
            "display_prediction": "AI" if pred["label"] == "ai_generated" else "REAL",
            "display_label": pred["display_label"],
            "model_score": pred["score"],
            "raw_logit": pred["raw_logit"],
            "is_correct": is_correct,
            "result_status": "Correct" if is_correct else "Incorrect",
            "subject": meta.get("subject", "general"),
            "category": meta.get("category", "synthetic"),
            "generator": meta.get("generator", "ProGAN / Generative Model"),
            "source": meta.get("source", "Standard benchmark")
        })

    total = len(results_list)
    correct = sum(1 for r in results_list if r["is_correct"])
    incorrect = total - correct

    acc = accuracy_score(y_true_binary, y_pred_binary)
    prec = precision_score(y_true_binary, y_pred_binary, zero_division=0)
    rec = recall_score(y_true_binary, y_pred_binary, zero_division=0)
    f1 = f1_score(y_true_binary, y_pred_binary, zero_division=0)

    # Scikit-learn confusion matrix:
    # rows: true [0=real, 1=ai]
    # cols: pred [0=real, 1=ai]
    # [[TN, FP],
    #  [FN, TP]]
    cm = confusion_matrix(y_true_binary, y_pred_binary, labels=[0, 1])
    tn, fp, fn, tp = int(cm[0, 0]), int(cm[0, 1]), int(cm[1, 0]), int(cm[1, 1])

    evaluation_data: Dict[str, Any] = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "model_info": detector.get_info(),
        "total": total,
        "total_real": len(real_files),
        "total_ai": len(ai_files),
        "correct": correct,
        "incorrect": incorrect,
        "accuracy": round(float(acc), 4),
        "precision": round(float(prec), 4),
        "recall": round(float(rec), 4),
        "f1": round(float(f1), 4),
        "confusion_matrix": {
            "matrix": [
                [tn, fp],
                [fn, tp]
            ],
            "labels": {
                "rows": ["Actual REAL", "Actual AI"],
                "columns": ["Predicted REAL", "Predicted AI"]
            },
            "tn": tn,
            "fp": fp,
            "fn": fn,
            "tp": tp
        },
        "results": results_list
    }

    # Persist to results/evaluation.json
    os.makedirs(RESULTS_DIR, exist_ok=True)
    with open(RESULTS_FILE, "w", encoding="utf-8") as f:
        json.dump(evaluation_data, f, indent=2)

    logger.info(f"Evaluation completed: {correct}/{total} correct, accuracy={acc:.4f}")
    return evaluation_data

def get_latest_evaluation() -> Optional[Dict[str, Any]]:
    """Returns the most recently saved evaluation results if present."""
    if os.path.exists(RESULTS_FILE):
        try:
            with open(RESULTS_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            logger.error(f"Error reading {RESULTS_FILE}: {e}")
            return None
    return None
