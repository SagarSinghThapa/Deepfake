import os
import time
import json
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader

from backend.custom_cnn.config import (
    TRAIN_DIR,
    VAL_DIR,
    CNN_WEIGHTS_PATH,
    CNN_HISTORY_PATH,
    WEIGHTS_DIR,
    RESULTS_DIR,
    IMAGE_SIZE,
    BATCH_SIZE,
    NUM_EPOCHS,
    LEARNING_RATE,
    WEIGHT_DECAY,
    DEVICE
)
from backend.custom_cnn.model import CustomCNN
from backend.custom_cnn.dataset import RealAIDataset

def train_custom_cnn():
    print(f"--- Starting Custom CNN Training on {DEVICE} ---")
    start_time = time.time()

    # 1. Datasets & DataLoaders
    train_dataset = RealAIDataset(TRAIN_DIR, is_train=True)
    val_dataset = RealAIDataset(VAL_DIR, is_train=False)

    print(f"Training samples: {len(train_dataset)} ({len(train_dataset)//2} Real, {len(train_dataset)//2} AI)")
    print(f"Validation samples: {len(val_dataset)} ({len(val_dataset)//2} Real, {len(val_dataset)//2} AI)")

    train_loader = DataLoader(
        train_dataset,
        batch_size=BATCH_SIZE,
        shuffle=True,
        num_workers=0,
        pin_memory=(DEVICE == "cuda")
    )

    val_loader = DataLoader(
        val_dataset,
        batch_size=BATCH_SIZE,
        shuffle=False,
        num_workers=0,
        pin_memory=(DEVICE == "cuda")
    )

    # 2. Model, Loss, Optimizer, Scheduler
    model = CustomCNN(dropout_rate=0.4).to(DEVICE)
    param_count = model.count_parameters()
    print(f"Model parameters: {param_count:,} (Random Initialization, No Pretrained Weights)")

    criterion = nn.BCEWithLogitsLoss()
    optimizer = optim.AdamW(model.parameters(), lr=LEARNING_RATE, weight_decay=WEIGHT_DECAY)
    scheduler = optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode="min", factor=0.5, patience=2)

    os.makedirs(WEIGHTS_DIR, exist_ok=True)
    os.makedirs(RESULTS_DIR, exist_ok=True)

    history = {
        "metadata": {
            "model_name": "Custom CNN",
            "architecture": "4-Block CNN with BatchNorm and GAP",
            "parameters": param_count,
            "trained_from_scratch": True,
            "pretrained": False,
            "device": DEVICE,
            "optimizer": "AdamW",
            "initial_lr": LEARNING_RATE,
            "weight_decay": WEIGHT_DECAY,
            "loss_function": "BCEWithLogitsLoss",
            "batch_size": BATCH_SIZE,
            "image_size": list(IMAGE_SIZE),
            "train_samples": len(train_dataset),
            "val_samples": len(val_dataset)
        },
        "epochs": [],
        "best_epoch": 0,
        "best_val_acc": 0.0,
        "best_val_loss": 999.0,
        "training_duration_seconds": 0.0
    }

    best_val_loss = float("inf")
    best_val_acc = 0.0
    best_epoch = 0

    for epoch in range(1, NUM_EPOCHS + 1):
        epoch_start = time.time()

        # Training Phase
        model.train()
        running_train_loss = 0.0
        train_correct = 0
        train_total = 0

        for images, labels in train_loader:
            images = images.to(DEVICE)
            labels = labels.to(DEVICE)

            optimizer.zero_grad()
            logits = model(images).squeeze(1)
            loss = criterion(logits, labels)
            loss.backward()
            optimizer.step()

            running_train_loss += loss.item() * images.size(0)
            preds = (torch.sigmoid(logits) >= 0.5).float()
            train_correct += (preds == labels).sum().item()
            train_total += labels.size(0)

        epoch_train_loss = running_train_loss / train_total
        epoch_train_acc = train_correct / train_total

        # Validation Phase
        model.eval()
        running_val_loss = 0.0
        val_correct = 0
        val_total = 0

        with torch.no_grad():
            for images, labels in val_loader:
                images = images.to(DEVICE)
                labels = labels.to(DEVICE)

                logits = model(images).squeeze(1)
                loss = criterion(logits, labels)

                running_val_loss += loss.item() * images.size(0)
                preds = (torch.sigmoid(logits) >= 0.5).float()
                val_correct += (preds == labels).sum().item()
                val_total += labels.size(0)

        epoch_val_loss = running_val_loss / val_total
        epoch_val_acc = val_correct / val_total

        current_lr = optimizer.param_groups[0]["lr"]
        scheduler.step(epoch_val_loss)

        epoch_duration = time.time() - epoch_start
        print(
            f"Epoch {epoch:02d}/{NUM_EPOCHS:02d} [{epoch_duration:.1f}s] - "
            f"Train Loss: {epoch_train_loss:.4f}, Train Acc: {epoch_train_acc:.4f} | "
            f"Val Loss: {epoch_val_loss:.4f}, Val Acc: {epoch_val_acc:.4f} | LR: {current_lr:.6f}"
        )

        history["epochs"].append({
            "epoch": epoch,
            "train_loss": round(epoch_train_loss, 4),
            "val_loss": round(epoch_val_loss, 4),
            "train_accuracy": round(epoch_train_acc, 4),
            "val_accuracy": round(epoch_val_acc, 4),
            "learning_rate": current_lr,
            "duration_seconds": round(epoch_duration, 2)
        })

        # Save Best Model Checkpoint
        if epoch_val_loss < best_val_loss:
            best_val_loss = epoch_val_loss
            best_val_acc = epoch_val_acc
            best_epoch = epoch
            torch.save(model.state_dict(), CNN_WEIGHTS_PATH)
            print(f"  --> Saved new best checkpoint at epoch {epoch} (Val Loss: {epoch_val_loss:.4f}, Val Acc: {epoch_val_acc:.4f})")

    total_duration = time.time() - start_time
    history["best_epoch"] = best_epoch
    history["best_val_acc"] = round(best_val_acc, 4)
    history["best_val_loss"] = round(best_val_loss, 4)
    history["training_duration_seconds"] = round(total_duration, 2)

    with open(CNN_HISTORY_PATH, "w") as f:
        json.dump(history, f, indent=2)

    print(f"\n--- Training Complete in {total_duration:.1f}s ---")
    print(f"Best Epoch: {best_epoch} | Best Val Acc: {best_val_acc:.4f} | Checkpoint: {CNN_WEIGHTS_PATH}")
    return history

if __name__ == "__main__":
    train_custom_cnn()
