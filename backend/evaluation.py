import os
import json
import logging
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from PIL import Image
from sklearn.metrics import confusion_matrix, accuracy_score, precision_score, recall_score, f1_score

from backend.detector import get_detector
from backend.custom_cnn.inference import get_custom_cnn_detector
from backend.preprocessing import load_and_validate_image

logger = logging.getLogger("deepvision.evaluation")

DATASET_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "dataset")
RESULTS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "results")
RESULTS_FILE = os.path.join(RESULTS_DIR, "evaluation.json")
COMPARISON_FILE = os.path.join(RESULTS_DIR, "comparison.json")
CNN_EVAL_FILE = os.path.join(RESULTS_DIR, "cnn_evaluation.json")
UNIVFD_EVAL_FILE = os.path.join(RESULTS_DIR, "univfd_evaluation.json")

def evaluate_single_model_on_benchmark(detector, model_type_str: str) -> Dict[str, Any]:
    """Evaluates a single detector service across the 20 held-out images."""
    metadata_path = os.path.join(DATASET_DIR, "metadata.json")
    with open(metadata_path, "r", encoding="utf-8") as f:
        meta_items = json.load(f)
    meta_dict = {item["filename"]: item for item in meta_items}

    real_dir = os.path.join(DATASET_DIR, "real")
    ai_dir = os.path.join(DATASET_DIR, "ai")

    real_files = sorted([f for f in os.listdir(real_dir) if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))])
    ai_files = sorted([f for f in os.listdir(ai_dir) if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))])

    results_list: List[Dict[str, Any]] = []
    y_true: List[int] = []
    y_pred: List[int] = []
    times: List[float] = []

    # 1. 10 Real Images
    for filename in real_files:
        filepath = os.path.join(real_dir, filename)
        with open(filepath, "rb") as f:
            img = load_and_validate_image(f.read())
        
        pred = detector.predict(img)
        is_correct = (pred["label"] == "real")
        y_true.append(0)
        y_pred.append(1 if pred["label"] == "ai_generated" else 0)
        times.append(pred.get("inference_ms", 0.0))

        meta = meta_dict.get(filename, {})
        results_list.append({
            "filename": filename,
            "folder": "dataset/real",
            "ground_truth": "real",
            "ground_truth_label": "REAL",
            "predicted_label": pred["label"],
            "display_prediction": "REAL" if pred["label"] == "real" else "AI",
            "display_label": pred["display_label"],
            "model_score": pred["score"],
            "raw_logit": pred["raw_logit"],
            "inference_ms": pred.get("inference_ms", 0.0),
            "is_correct": is_correct,
            "result_status": "Correct" if is_correct else "Incorrect",
            "subject": meta.get("subject", "general"),
            "category": meta.get("category", "photograph"),
            "generator": meta.get("generator", "N/A (authentic photograph)"),
            "source": meta.get("source", "Standard benchmark")
        })

    # 2. 10 AI Images
    for filename in ai_files:
        filepath = os.path.join(ai_dir, filename)
        with open(filepath, "rb") as f:
            img = load_and_validate_image(f.read())
        
        pred = detector.predict(img)
        is_correct = (pred["label"] == "ai_generated")
        y_true.append(1)
        y_pred.append(1 if pred["label"] == "ai_generated" else 0)
        times.append(pred.get("inference_ms", 0.0))

        meta = meta_dict.get(filename, {})
        results_list.append({
            "filename": filename,
            "folder": "dataset/ai",
            "ground_truth": "ai_generated",
            "ground_truth_label": "AI",
            "predicted_label": pred["label"],
            "display_prediction": "AI" if pred["label"] == "ai_generated" else "REAL",
            "display_label": pred["display_label"],
            "model_score": pred["score"],
            "raw_logit": pred["raw_logit"],
            "inference_ms": pred.get("inference_ms", 0.0),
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

    acc = accuracy_score(y_true, y_pred)
    prec = precision_score(y_true, y_pred, zero_division=0)
    rec = recall_score(y_true, y_pred, zero_division=0)
    f1 = f1_score(y_true, y_pred, zero_division=0)

    cm = confusion_matrix(y_true, y_pred, labels=[0, 1])
    tn, fp, fn, tp = int(cm[0, 0]), int(cm[0, 1]), int(cm[1, 0]), int(cm[1, 1])
    avg_ms = round(sum(times) / len(times), 2) if times else 0.0

    return {
        "model_name": detector.get_info().get("name", model_type_str),
        "model_type": model_type_str,
        "accuracy": round(float(acc), 4),
        "precision": round(float(prec), 4),
        "recall": round(float(rec), 4),
        "f1": round(float(f1), 4),
        "correct": correct,
        "incorrect": incorrect,
        "total": total,
        "avg_inference_ms": avg_ms,
        "confusion_matrix": {
            "matrix": [[tn, fp], [fn, tp]],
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

def run_comparative_evaluation() -> Dict[str, Any]:
    """Runs evaluation on both Custom CNN and UnivFD against the same 20 images."""
    os.makedirs(RESULTS_DIR, exist_ok=True)
    univfd = get_detector()
    custom_cnn = get_custom_cnn_detector()

    univfd_eval = evaluate_single_model_on_benchmark(univfd, "UniversalFakeDetect (Pretrained Baseline)")
    cnn_eval = evaluate_single_model_on_benchmark(custom_cnn, "Custom CNN V2 (From-Scratch Experimental Baseline)")

    comparison_data = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "dataset": {
            "real": 10,
            "ai": 10,
            "total": 20
        },
        "custom_cnn": cnn_eval,
        "univfd": univfd_eval,
        "comparison_summary": {
            "higher_accuracy_model": "UniversalFakeDetect" if univfd_eval["accuracy"] >= cnn_eval["accuracy"] else "Custom CNN V2",
            "accuracy_difference": round(abs(univfd_eval["accuracy"] - cnn_eval["accuracy"]), 4),
            "faster_model": "Custom CNN V2" if cnn_eval["avg_inference_ms"] <= univfd_eval["avg_inference_ms"] else "UniversalFakeDetect",
            "notes": "Evaluated on 10 real faces and 10 StyleGAN-generated synthetic faces from RajuFace/140k-Real-and-Fake-Faces (official test split, 0 leakage with dataset_v2)."
        }
    }

    # Save to disk
    with open(COMPARISON_FILE, "w", encoding="utf-8") as f:
        json.dump(comparison_data, f, indent=2)

    with open(CNN_EVAL_FILE, "w", encoding="utf-8") as f:
        json.dump(cnn_eval, f, indent=2)

    with open(UNIVFD_EVAL_FILE, "w", encoding="utf-8") as f:
        json.dump(univfd_eval, f, indent=2)

    # Maintain backward compatibility for results/evaluation.json
    backward_compatible_univfd = {
        "timestamp": comparison_data["timestamp"],
        "model_info": univfd.get_info(),
        "total": univfd_eval["total"],
        "total_real": 10,
        "total_ai": 10,
        "correct": univfd_eval["correct"],
        "incorrect": univfd_eval["incorrect"],
        "accuracy": univfd_eval["accuracy"],
        "precision": univfd_eval["precision"],
        "recall": univfd_eval["recall"],
        "f1": univfd_eval["f1"],
        "confusion_matrix": univfd_eval["confusion_matrix"],
        "results": univfd_eval["results"]
    }
    with open(RESULTS_FILE, "w", encoding="utf-8") as f:
        json.dump(backward_compatible_univfd, f, indent=2)

    return comparison_data

def run_evaluation() -> Dict[str, Any]:
    """Backward compatible run_evaluation (executes comparative and returns UnivFD data)."""
    comp = run_comparative_evaluation()
    return get_latest_evaluation()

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

def get_latest_comparative_evaluation() -> Optional[Dict[str, Any]]:
    """Returns comparative evaluation results if present, otherwise computes them."""
    if os.path.exists(COMPARISON_FILE):
        try:
            with open(COMPARISON_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            logger.error(f"Error reading {COMPARISON_FILE}: {e}")
    return run_comparative_evaluation()
