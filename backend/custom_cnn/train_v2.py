"""
Crash/power-loss-resumable training for the Custom CNN V2.

Guarantees:
  * After EVERY epoch, atomically writes (tmp file + os.replace):
      - backend/weights/custom_cnn_v2_latest.pth   full resume state
      - backend/weights/custom_cnn_v2_best.pth     best val checkpoint
      - results/cnn_training_history_v2.json       full per-epoch history
    so an unexpected shutdown loses at most the current epoch.
  * On start, if a valid latest checkpoint exists it resumes from epoch+1.
  * The best checkpoint is never overwritten by a worse model.

Usage:
    python -m backend.custom_cnn.train_v2
    python -m backend.custom_cnn.train_v2 --max-epochs 35
    python -m backend.custom_cnn.train_v2 --fresh     # ignore resume state
"""
import os
import sys
import json
import time
import argparse
import random
import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from sklearn.metrics import precision_score, recall_score, f1_score, confusion_matrix

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from backend.custom_cnn.config import WEIGHTS_DIR, RESULTS_DIR, DEVICE
from backend.custom_cnn.dataset import RealAIDataset
from backend.custom_cnn.model import CustomCNN
from backend.custom_cnn.model_v2 import CustomCNNV2

LATEST_PATH = os.path.join(WEIGHTS_DIR, "custom_cnn_v2_latest.pth")
BEST_PATH = os.path.join(WEIGHTS_DIR, "custom_cnn_v2_best.pth")
HISTORY_PATH = os.path.join(RESULTS_DIR, "cnn_training_history_v2.json")


def atomic_torch_save(obj, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    torch.save(obj, tmp)
    os.replace(tmp, path)


def atomic_json_save(obj, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, indent=2)
    os.replace(tmp, path)


def seed_everything(seed):
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    torch.cuda.manual_seed_all(seed)


def build_model(arch_args):
    if arch_args["name"] == "v1":
        return CustomCNN(dropout_rate=arch_args["dropout"])
    return CustomCNNV2(
        dropout_rate=arch_args["dropout"],
        widths=tuple(arch_args["widths"]),
        blocks_per_stage=arch_args["blocks_per_stage"],
        use_highpass=arch_args["use_highpass"],
    )


def evaluate(model, loader, criterion, device, amp_dtype=None):
    model.eval()
    loss_sum = 0.0
    y_true, y_pred = [], []
    use_amp = (device == "cuda") and (amp_dtype is not None)
    with torch.no_grad():
        for images, labels in loader:
            images = images.to(device, non_blocking=True, memory_format=torch.channels_last)
            labels = labels.to(device, non_blocking=True)
            with torch.amp.autocast("cuda", dtype=amp_dtype or torch.float16, enabled=use_amp):
                logits = model(images).squeeze(1)
                loss = criterion(logits, labels)
            loss_sum += loss.item() * labels.numel()
            preds = (torch.sigmoid(logits) >= 0.5).float()
            y_true.extend(labels.cpu().tolist())
            y_pred.extend(preds.cpu().tolist())
    total = len(y_true)
    acc = sum(int(t == p) for t, p in zip(y_true, y_pred)) / max(1, total)
    real_total = sum(1 for t in y_true if t == 0)
    ai_total = sum(1 for t in y_true if t == 1)
    real_acc = sum(1 for t, p in zip(y_true, y_pred) if t == 0 and p == 0) / max(1, real_total)
    ai_acc = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 1) / max(1, ai_total)
    prec = precision_score(y_true, y_pred, zero_division=0)
    rec = recall_score(y_true, y_pred, zero_division=0)
    f1 = f1_score(y_true, y_pred, zero_division=0)
    cm = confusion_matrix(y_true, y_pred, labels=[0, 1])
    tn, fp, fn, tp = int(cm[0, 0]), int(cm[0, 1]), int(cm[1, 0]), int(cm[1, 1])
    return {
        "val_loss": round(loss_sum / max(1, total), 4),
        "val_accuracy": round(acc, 4),
        "val_real_accuracy": round(real_acc, 4),
        "val_ai_accuracy": round(ai_acc, 4),
        "precision": round(float(prec), 4),
        "recall": round(float(rec), 4),
        "f1": round(float(f1), 4),
        "confusion_matrix": {"tn": tn, "fp": fp, "fn": fn, "tp": tp,
                             "matrix": [[tn, fp], [fn, tp]]},
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data-dir", default=None)
    ap.add_argument("--arch", default="v2", choices=["v1", "v2"])
    ap.add_argument("--blocks-per-stage", type=int, default=2)
    ap.add_argument("--max-epochs", type=int, default=35)
    ap.add_argument("--min-epochs", type=int, default=20)
    ap.add_argument("--min-acc", type=float, default=0.60)
    ap.add_argument("--patience", type=int, default=12)
    ap.add_argument("--batch-size", type=int, default=64)
    ap.add_argument("--num-workers", type=int, default=4,
                    help="DataLoader workers; >0 overlaps CPU augmentation with GPU compute")
    ap.add_argument("--amp-dtype", default="bf16", choices=["bf16", "fp16", "none"],
                    help="Autocast precision. bf16 is ~11x faster than fp16 on this GPU.")
    ap.add_argument("--lr", type=float, default=1e-3)
    ap.add_argument("--weight-decay", type=float, default=1e-4)
    ap.add_argument("--dropout", type=float, default=0.3)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--fresh", action="store_true", help="ignore any existing resume checkpoint")
    args = ap.parse_args()

    base = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    data_dir = args.data_dir or os.path.join(base, "dataset_v2")
    if not os.path.isdir(data_dir):
        data_dir = os.path.join(base, "dataset")

    arch_args = {
        "name": args.arch,
        "dropout": args.dropout,
        "widths": [32, 64, 128, 256],
        "blocks_per_stage": args.blocks_per_stage,
        "use_highpass": True,
    }

    # ---------- resume ----------
    start_epoch = 1
    history = None
    resume_info = "fresh start"
    checkpoint = None
    if os.path.exists(LATEST_PATH) and not args.fresh:
        try:
            checkpoint = torch.load(LATEST_PATH, map_location="cpu", weights_only=False)
            if checkpoint.get("arch_args") != arch_args:
                print("Latest checkpoint arch mismatch -> starting fresh", flush=True)
                checkpoint = None
            else:
                start_epoch = checkpoint["epoch"] + 1
                history = checkpoint.get("training_history") or checkpoint["history"]
                resume_info = f"resumed from epoch {checkpoint['epoch']}"
        except Exception as e:
            print(f"Could not load resume checkpoint ({e}) -> starting fresh", flush=True)
            checkpoint = None

    total_epochs = checkpoint["total_epochs"] if checkpoint else args.max_epochs
    seed_everything(args.seed)

    device = DEVICE
    if device == "cuda":
        # Fixed 224x224 inputs, so cuDNN can safely autotune once up front.
        torch.backends.cudnn.benchmark = True
    train_ds = RealAIDataset(os.path.join(data_dir, "training"), is_train=True, augment="v2")
    val_ds = RealAIDataset(os.path.join(data_dir, "validation"), is_train=False)
    nw = max(0, args.num_workers)
    train_loader = DataLoader(train_ds, batch_size=args.batch_size, shuffle=True,
                              num_workers=nw, pin_memory=(device == "cuda"), drop_last=True,
                              persistent_workers=(nw > 0))
    val_loader = DataLoader(val_ds, batch_size=max(32, args.batch_size), shuffle=False,
                            num_workers=nw, pin_memory=(device == "cuda"),
                            persistent_workers=(nw > 0))

    amp_dtype = {"bf16": torch.bfloat16, "fp16": torch.float16, "none": None}[args.amp_dtype]
    use_amp = (device == "cuda") and (amp_dtype is not None)
    model = build_model(arch_args).to(device, memory_format=torch.channels_last)
    criterion = nn.BCEWithLogitsLoss()
    optimizer = optim.AdamW(model.parameters(), lr=args.lr, weight_decay=args.weight_decay)
    scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=total_epochs)
    # GradScaler is only needed (and only safe) for fp16; bf16 has fp32 range.
    scaler = torch.amp.GradScaler("cuda", enabled=(device == "cuda" and amp_dtype == torch.float16))

    if checkpoint:
        model.load_state_dict(checkpoint["model_state_dict"])
        optimizer.load_state_dict(checkpoint["optimizer_state_dict"])
        scaler.load_state_dict(checkpoint["scaler_state_dict"])
        scheduler.load_state_dict(checkpoint["scheduler_state_dict"])
        try:
            torch.set_rng_state(checkpoint["torch_rng"])
            np.random.set_state(checkpoint["numpy_rng"])
            random.setstate(checkpoint["python_rng"])
        except Exception:
            pass

    if history is None:
        history = {
            "metadata": {
                "model_name": "Custom CNN V2",
                "architecture": "Residual CNN with fixed high-pass stem",
                "parameters": model.count_parameters(),
                "trained_from_scratch": True,
                "pretrained": False,
                "device": device,
                "optimizer": "AdamW",
                "initial_lr": args.lr,
                "weight_decay": args.weight_decay,
                "scheduler": "CosineAnnealingLR",
                "loss_function": "BCEWithLogitsLoss",
                "batch_size": args.batch_size,
                "num_workers": args.num_workers,
                "amp": args.amp_dtype,
                "image_size": [224, 224],
                "train_samples": len(train_ds),
                "val_samples": len(val_ds),
                "dataset_dir": data_dir,
                "threshold": 0.5,
                "augmentation": "RandomResizedCrop+flip+ColorJitter+RandomJPEG+blur+erasing (train); CentreCrop (eval)",
                "seed": args.seed,
                "total_epochs_planned": total_epochs,
            },
            "epochs": [],
            "best_epoch": 0,
            "best_val_acc": 0.0,
            "best_val_loss": 999.0,
            "training_duration_seconds": 0.0,
            "status": "running",
        }

    best_val_acc = history.get("best_val_acc", 0.0)
    best_val_loss = history.get("best_val_loss", 999.0)
    best_epoch = history.get("best_epoch", 0)
    epochs_without_improvement = 0

    print(f"DATA={data_dir} train={len(train_ds)} val={len(val_ds)}", flush=True)
    print(f"ARCH={arch_args} params={model.count_parameters():,} device={device}", flush=True)
    print(f"RESUME: {resume_info} | next epoch={start_epoch} total_epochs={total_epochs}", flush=True)

    if start_epoch > total_epochs:
        print("Training already complete.", flush=True)
        return

    session_start = time.time()
    history["status"] = "running"
    for epoch in range(start_epoch, total_epochs + 1):
        t0 = time.time()
        model.train()
        run_loss = 0.0
        correct = 0
        total = 0
        for images, labels in train_loader:
            images = images.to(device, non_blocking=True, memory_format=torch.channels_last)
            labels = labels.to(device, non_blocking=True)
            optimizer.zero_grad(set_to_none=True)
            with torch.amp.autocast("cuda", dtype=amp_dtype or torch.float16, enabled=use_amp):
                logits = model(images).squeeze(1)
                loss = criterion(logits, labels)
            scaler.scale(loss).backward()
            scaler.step(optimizer)
            scaler.update()
            run_loss += loss.item() * labels.numel()
            correct += ((torch.sigmoid(logits) >= 0.5).float() == labels).sum().item()
            total += labels.numel()

        train_loss = run_loss / total
        train_acc = correct / total
        metrics = evaluate(model, val_loader, criterion, device, amp_dtype)
        lr_now = optimizer.param_groups[0]["lr"]
        scheduler.step()
        dur = time.time() - t0

        improved = (metrics["val_accuracy"] > best_val_acc) or (
            metrics["val_accuracy"] == best_val_acc and metrics["val_loss"] < best_val_loss)
        if improved:
            best_val_acc = metrics["val_accuracy"]
            best_val_loss = metrics["val_loss"]
            best_epoch = epoch
            epochs_without_improvement = 0
        else:
            epochs_without_improvement += 1

        record = {
            "epoch": epoch,
            "train_loss": round(train_loss, 4),
            "train_accuracy": round(train_acc, 4),
            "val_loss": metrics["val_loss"],
            "val_accuracy": metrics["val_accuracy"],
            "val_real_accuracy": metrics["val_real_accuracy"],
            "val_ai_accuracy": metrics["val_ai_accuracy"],
            "precision": metrics["precision"],
            "recall": metrics["recall"],
            "f1": metrics["f1"],
            "confusion_matrix": metrics["confusion_matrix"],
            "learning_rate": lr_now,
            "duration_seconds": round(dur, 2),
        }
        history["epochs"].append(record)
        history["best_epoch"] = best_epoch
        history["best_val_acc"] = round(best_val_acc, 4)
        history["best_val_loss"] = round(best_val_loss, 4)
        history["training_duration_seconds"] = round(
            history.get("training_duration_seconds", 0.0) + dur, 2)

        print(f"Epoch {epoch:02d}/{total_epochs} [{dur:.1f}s] "
              f"train {train_loss:.4f}/{train_acc:.4f} | "
              f"val {metrics['val_loss']:.4f}/{metrics['val_accuracy']:.4f} "
              f"(real {metrics['val_real_accuracy']:.3f} ai {metrics['val_ai_accuracy']:.3f}) | "
              f"P {metrics['precision']:.3f} R {metrics['recall']:.3f} F1 {metrics['f1']:.3f} | "
              f"lr {lr_now:.6f} | best {best_val_acc:.4f}@{best_epoch}"
              + (" *" if improved else ""), flush=True)

        # ---- atomic state capture after every epoch ----
        ckpt = {
            "epoch": epoch,
            "total_epochs": total_epochs,
            "arch_args": arch_args,
            "train_args": vars(args),
            "model_state_dict": model.state_dict(),
            "optimizer_state_dict": optimizer.state_dict(),
            "scheduler_state_dict": scheduler.state_dict(),
            "scaler_state_dict": scaler.state_dict(),
            "best_val_metric": best_val_acc,
            "best_val_loss": best_val_loss,
            "best_epoch": best_epoch,
            "history": history,
            "training_history": history,
            "torch_rng": torch.get_rng_state(),
            "numpy_rng": np.random.get_state(),
            "python_rng": random.getstate(),
        }
        atomic_torch_save(ckpt, LATEST_PATH)
        atomic_json_save(history, HISTORY_PATH)
        if improved:
            atomic_torch_save({"epoch": epoch, "arch_args": arch_args,
                               "model_state_dict": model.state_dict(),
                               "metrics": metrics, "best_val_acc": best_val_acc,
                               "best_val_loss": best_val_loss}, BEST_PATH)
            print(f"  -> best checkpoint saved (epoch {epoch}, val_acc {best_val_acc:.4f})", flush=True)

        # ---- stop criteria ----
        if epoch >= args.min_epochs and best_val_acc < args.min_acc:
            history["status"] = f"stopped_not_learning (best_val_acc={best_val_acc:.4f} < {args.min_acc})"
            print(f"\nSTOP: not learning adequately at epoch {epoch} "
                  f"(best val acc {best_val_acc:.4f} < {args.min_acc}).", flush=True)
            break
        if epochs_without_improvement >= args.patience:
            history["status"] = f"stopped_early (no improvement for {args.patience} epochs)"
            print(f"\nSTOP: no validation improvement for {args.patience} epochs.", flush=True)
            break

    if history["status"] == "running":
        history["status"] = "completed"
    atomic_json_save(history, HISTORY_PATH)
    print(f"\nDONE status={history['status']} best_epoch={best_epoch} "
          f"best_val_acc={best_val_acc:.4f} history={HISTORY_PATH}", flush=True)


if __name__ == "__main__":
    main()
