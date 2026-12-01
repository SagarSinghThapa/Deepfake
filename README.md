# DeepVision — AI-Generated Image Detection & Evaluation Platform

## Overview
**DeepVision** is an educational and research web application for detecting whether an uploaded image is **Likely Real** or **Likely AI-generated**, and for empirically comparing two fundamentally different visual detection paradigms:
1. **Custom CNN V2 (Experimental Baseline — Trained From Scratch)**: A 2,796,161-parameter residual convolutional neural network with a high-pass noise-residual stem, designed and trained from random initialization on a leakage-free dataset.
2. **UniversalFakeDetect (Pretrained Baseline)**: The published CVPR 2023 detector by Ojha et al., combining OpenAI's frozen **CLIP ViT-L/14** Vision Transformer backbone with a pretrained linear detection head (`fc_weights.pth`).

---

## Research Question
> *How does a custom CNN trained from scratch compare with a pretrained CLIP/UniversalFakeDetect detector when identifying AI-generated images?*

---

## Why This Is a Generative AI Project
Generative models (GANs such as ProGAN/StyleGAN and diffusion models such as Stable Diffusion) leave subtle statistical, spectral, and structural artifacts during image synthesis. DeepVision investigates how different neural architectures—local high-frequency residual CNNs versus foundation Vision Transformers—detect synthetic imagery, and evaluates their generalization, latency, and failure modes.

---

## System Architecture
- **Frontend**: React + Vite + Tailwind CSS + Recharts + Lucide icons, featuring interactive SVG/CSS neural-network visualizations for Custom CNN V2, UniversalFakeDetect, and Compare Mode.
- **Backend**: FastAPI + Uvicorn + PyTorch (CUDA with automatic CPU fallback) + Pillow + scikit-learn.
- **Single-Load Model Lifecycle**: Both Custom CNN V2 and UniversalFakeDetect load once at startup and run on the same validated uploaded image.

---

## Custom CNN V2

### CNN Architecture
Implemented in `backend/custom_cnn/model_v2.py` (`CustomCNNV2`):
- **Input**: `224 × 224 × 3` RGB
- **High-Pass Stem**: `hp = x - avg_pool2d(x, kernel=3)` concatenated with RGB (`6 × 224 × 224`) → `Conv3×3 (6→32) + BatchNorm + ReLU`
- **4 Residual Stages** (`widths = (32, 64, 128, 256)`, `2 BasicBlocks` per stage, stride 2 downsampling at stages 2, 3, 4)
- **Pooling & Classifier**: `AdaptiveAvgPool2d(1)` → `256-D` vector → `Dropout(0.3)` → `Linear(256, 1)` → raw logit → Sigmoid
- **Total Parameters**: **2,796,161** (strictly from scratch; zero pretrained weights)

### High-Pass Stem
Computes `hp = x - blur(x)` using a parameter-free `3×3` average blur and concatenates it with the RGB channels so the first convolutional layer directly observes local high-frequency residual patterns.

### Residual Connections
Each `BasicBlock` computes `ReLU(BN(Conv(ReLU(BN(Conv(x))))) + shortcut(x))`, enabling stable gradient propagation across the 4 residual stages.

### Training Dataset
- **Source**: `dataset_v2` (ProGAN 20-category subset)
- **Training images**: **6,375** (3,187 Real, 3,188 AI)
- **Validation images**: **1,605** (803 Real, 802 AI)

### Leakage Prevention
Verified in `results/dataset_v2_verification.json`:
- Exact SHA-256 overlap between train/val/benchmark = **0**
- Perceptual dHash overlap between train/val/benchmark = **0**
- The earlier V1 experiment (`custom_cnn_v1_contaminated.pth`) had evaluation leakage concerns and is preserved only as an invalidated historical artifact.

### Training Procedure
- **Script**: `backend/custom_cnn/train_v2.py`
- **Optimizer**: AdamW (`lr = 1e-3`, Cosine schedule)
- **Batch Size**: 32 | **Precision**: `bf16` autocast | **Loss**: `BCEWithLogitsLoss` | **Threshold**: `0.5`
- **Duration**: ~18.2 minutes (1,093.19s), stopped at Epoch 20 under the `stopped_not_learning` rule (Best Epoch: **19**).

### CNN Results
- **Best Validation Accuracy**: **57.57%** (1,605 validation images)
- **Best Validation Loss**: **0.6875**
- **Real Accuracy**: **60.9%** | **AI Accuracy**: **54.2%**
- **Precision**: **58.1%** | **Recall**: **54.2%** | **F1**: **56.1%**
- **Validation Confusion Matrix**: `TN = 489`, `FP = 314`, `FN = 367`, `TP = 435`

### Why CNN Performance Is Limited
Learning generalizable synthetic-image artifacts directly from random initialization on ~6,375 images is challenging because pixel/residual statistics vary widely across object categories and compression levels without large-scale visual priors.

---

## UniversalFakeDetect

### CLIP ViT-L/14
Uses OpenAI's pretrained `CLIP ViT-L/14` Vision Transformer (24 Transformer layers, 14×14 patches) with reference-exact preprocessing (`CenterCrop(224)` + CLIP normalization) to extract a **raw un-normalized 768-D visual representation**, followed by the pretrained linear classification head (`backend/weights/fc_weights.pth`).

---

## Model Comparison & Verified 20-Image Face Benchmark
The **final verified benchmark** (`results/final_benchmark_manifest.json`) was selected **before model inference** from the official `test` split of **`RajuFace/140k-Real-and-Fake-Faces`** (Hugging Face):
- **Composition**: **10 Real Faces** (`label = 0`, `generator = Real`, test rows `0, 2, 4, 6, 8, 10, 12, 14, 16, 18`) + **10 StyleGAN-Generated Synthetic Faces** (`label = 1`, `generator = StyleGAN`, test rows `1, 3, 5, 7, 9, 11, 13, 15, 17, 19`).
- **Leakage Check**: **0** exact SHA-256 overlaps and **0** perceptual dHash overlaps against all `7,980` images in `dataset_v2/training/` and `dataset_v2/validation/`.

| Model | Role | CNN Dev Validation (`dataset_v2`, 1,605) | Verified 20-Image Face Benchmark | Precision | Recall | F1 | Avg Latency (CUDA) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **UniversalFakeDetect** | **Primary Pretrained Detector** (CLIP ViT-L/14) | — | **60.0% (12/20)** | **1.0000** | 0.2000 | 0.3333 | ~87.7 ms |
| **Custom CNN V2** | Experimental Baseline (From Scratch) | 57.57% (`P=58.1%, R=54.2%, F1=56.1%`) | **55.0% (11/20)** | 0.5556 | 0.5000 | 0.5263 | **~16.5 ms** |

> *Notes: StyleGAN-generated faces represent synthetic facial media and are not necessarily face-swap deepfakes. The limited Custom CNN V2 performance may partly reflect distribution shift between its general ProGAN training data (`dataset_v2`) and the StyleGAN face benchmark. This 20-image set is a small experimental benchmark and does not establish real-world detector accuracy.*

---

## Dynamic Neural-Network Visualization
The **Models** page (`/models`) provides interactive React/SVG visualizations for:
- **Custom CNN V2**: 9-stage pipeline with High-Pass Stem, stacked feature maps (`Spatial Resolution ↓, Feature Depth ↑`), animated Residual Block (Main + Skip path), Layer Inspector, `Play / Pause / Step / Restart`, `0.5×–2×` speed, and `Presentation Mode`.
- **UniversalFakeDetect**: 9-stage Transformer pipeline with 16×16 patch grid overlay, positional embeddings, conceptual self-attention arcs, 24-block ViT stack, 768-D representation, and UnivFD Linear Head.
- **Compare Mode**: Branches one uploaded image simultaneously into both pipelines and reveals real backend Model Scores and `Models Agree / Disagree`.

---

## API
- `GET /health` — Backend status and compute device (`cuda` / `cpu`)
- `GET /models` — Metadata and specs for Custom CNN V2 and UniversalFakeDetect
- `GET /training/history` — Custom CNN V2 epoch history (`results/cnn_training_history_v2.json`)
- `POST /predict/custom-cnn` — Custom CNN V2 inference
- `POST /predict/univfd` — UniversalFakeDetect inference
- `POST /predict/compare` & `POST /predict` — Dual-model inference + agreement
- `GET /evaluate/compare`, `POST /evaluate/compare`, `GET /evaluation` — 20-image benchmark evaluation

---

## Frontend
React 18, Vite, Tailwind CSS, React Router, Recharts, Lucide React.
Navigation: `HOME`, `DETECTOR`, `MODELS`, `EVALUATION`, `HOW IT WORKS`.

---

## Installation

### Backend
```bash
pip install -r backend/requirements.txt
```

### Frontend
```bash
cd frontend
npm install
cd ..
```

---

## Running Backend
```bash
uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

## Running Frontend
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173`.

---

## Limitations
- No detector works reliably on every generator; unseen generators can cause false negatives.
- Compression, editing, screenshots, and resizing can alter detector signals.
- **Model Score** is statistical evidence, not proof of authenticity.
- Custom CNN V2 achieved limited validation performance (57.57%).
- The 20-image benchmark is small and does not establish real-world accuracy.

## Ethical Use
DeepVision is strictly an educational and research detection platform. It does **not** perform face swapping, deepfake generation, or impersonation of real people.
