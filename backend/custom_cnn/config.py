import os
import torch

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BACKEND_DIR = os.path.join(BASE_DIR, "backend")

# Dataset Directories
DATASET_DIR = os.path.join(BASE_DIR, "dataset")
# Expanded, leakage-safe training corpus (built from 20 ProGAN categories and
# verified to contain zero overlap with the held-out benchmark).
DATASET_V2_DIR = os.path.join(BASE_DIR, "dataset_v2")
TRAIN_DIR = os.path.join(DATASET_V2_DIR if os.path.isdir(DATASET_V2_DIR) else DATASET_DIR, "training")
VAL_DIR = os.path.join(DATASET_V2_DIR if os.path.isdir(DATASET_V2_DIR) else DATASET_DIR, "validation")
EVAL_DIR = DATASET_DIR  # held out dataset/real and dataset/ai

# Weights and Results
WEIGHTS_DIR = os.path.join(BACKEND_DIR, "weights")
CNN_WEIGHTS_PATH = os.path.join(WEIGHTS_DIR, "custom_cnn_v2_best.pth")
RESULTS_DIR = os.path.join(BASE_DIR, "results")
CNN_HISTORY_PATH = os.path.join(RESULTS_DIR, "cnn_training_history_v2.json")
CNN_SUMMARY_PATH = os.path.join(RESULTS_DIR, "cnn_training_summary_v2.json")

# Hyperparameters
IMAGE_SIZE = (224, 224)
BATCH_SIZE = 32
NUM_EPOCHS = 20
LEARNING_RATE = 1e-3
WEIGHT_DECAY = 1e-4
DROPOUT_RATE = 0.3
THRESHOLD = 0.5

# Device
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
