# DeepVision — AI-Generated Image Detection & Evaluation Platform

An educational and research web application for detecting whether an uploaded image is **Likely Real** or **Likely AI-Generated** using the pretrained **UniversalFakeDetect (UnivFD)** architecture backed by OpenAI's **CLIP ViT-L/14** visual feature extractor.

Includes a complete experimental evaluation suite with exactly 10 real photographs and 10 AI-generated images with verifiable provenance and real-time metric computation.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Pretrained Model](#pretrained-model)
- [Model Source](#model-source)
- [Dataset](#dataset)
- [Evaluation Method](#evaluation-method)
- [Metrics](#metrics)
- [Installation](#installation)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Folder Structure](#folder-structure)
- [Limitations](#limitations)
- [Ethical Use](#ethical-use)
- [Troubleshooting](#troubleshooting)
- [Future Improvements](#future-improvements)

---

## Overview

Modern deep learning generative models (such as Diffusion Models and Generative Adversarial Networks) synthesize images that can be difficult for human observers to differentiate from genuine camera photographs.

**DeepVision** is a local university research prototype that addresses cross-generator generalization by using a frozen foundation model (OpenAI CLIP ViT-L/14) coupled with a linear classification head trained to spot generative structural and frequency artifacts.

> [!IMPORTANT]
> This platform produces **probabilistic model-based evidence**, not definitive or legal proof of authenticity. Language throughout the platform strictly uses *"Likely Real"* and *"Likely AI-generated"* to reflect scientific rigor.

---

## Features

- **Genuine Pretrained Inference**: Powered by UniversalFakeDetect (Ojha et al., CVPR 2023) and OpenAI CLIP ViT-L/14. Zero random numbers or mock predictions.
- **Robust File Ingestion**: Drag-and-drop or click-to-upload supporting JPEG, PNG, and WEBP with client and server-side validation against corrupted, empty, or oversized files (10 MB limit).
- **Single-Load Model Lifecycle**: Loads backbone neural network and weights once on server startup, executing on GPU (CUDA) when available and smoothly falling back to CPU.
- **Standardized 20-Image Benchmark Experiment**: Evaluates exactly 10 real images (LSUN / ImageNet validation scenes) and 10 AI-generated images (ProGAN benchmark).
- **Live Empirical Metrics**: Dynamic computation of Accuracy, Precision, Recall, F1 Score, and a complete 2×2 Confusion Matrix persisted to `results/evaluation.json`.
- **Educational Knowledge Center**: Clear walkthrough of generative pipelines (GANs, Diffusion, Image-to-Image), detection mechanics, and technical limitations.
- **Restrained Dark Theme UI**: Built with React, Vite, and Tailwind CSS with smooth transitions and full responsive layout across mobile, tablet, laptop, and desktop.

---

## Architecture

```
                  ┌─────────────────────────────────────────┐
                  │              User / Client              │
                  │   (React + Vite + Tailwind CSS SPA)     │
                  └────────────────────┬────────────────────┘
                                       │ HTTP / REST
                                       ▼
                  ┌─────────────────────────────────────────┐
                  │             FastAPI Backend             │
                  │  (Validation, CORS, Static File Server) │
                  └────────────────────┬────────────────────┘
                                       │
                      ┌────────────────┴────────────────┐
                      ▼                                 ▼
         ┌─────────────────────────┐       ┌─────────────────────────┐
         │     /predict Endpoint   │       │   /evaluate Endpoint    │
         └────────────┬────────────┘       └────────────┬────────────┘
                      │                                 │
                      ▼                                 ▼
         ┌─────────────────────────────────────────────────────────┐
         │            Image Preprocessing (Pillow / PIL)           │
         │  (EXIF Orientation, RGB Conversion, 224x224 Bicubic)   │
         └─────────────────────────────┬───────────────────────────┘
                                       │
                                       ▼
         ┌─────────────────────────────────────────────────────────┐
         │            CLIP ViT-L/14 Vision Transformer             │
         │     (Frozen Feature Extractor -> 768-dim Vector)        │
         └─────────────────────────────┬───────────────────────────┘
                                       │
                                       ▼
         ┌─────────────────────────────────────────────────────────┐
         │         UniversalFakeDetect Classification Head         │
         │      (Linear Layer: 768 -> 1 Logit -> Sigmoid)          │
         └─────────────────────────────┬───────────────────────────┘
                                       │
                                       ▼
         ┌─────────────────────────────────────────────────────────┐
         │                    Structured Output                    │
         │   Score < 0.50: Likely Real | Score >= 0.50: Likely AI  │
         └─────────────────────────────────────────────────────────┘
```

---

## Technology Stack

- **Backend**: Python 3.10+, FastAPI, Uvicorn, Pydantic, Pillow, Python-Multipart
- **Machine Learning**: PyTorch, OpenAI CLIP (`clip`), Torchvision, Scikit-learn, NumPy
- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router v7, Lucide React, Recharts
- **Storage / Formats**: Local JSON (`dataset/metadata.json`, `results/evaluation.json`)

---

## Pretrained Model

- **Architecture**: Vision Transformer `ViT-L/14` (Visual projection dimension: 768) + Linear Probe (`nn.Linear(768, 1)`).
- **Classification Head Weights**: `backend/weights/fc_weights.pth` (trained weights by Ojha et al.).
- **Threshold**: `0.5000` (values `< 0.5` are labeled *Likely Real*; values `≥ 0.5` are labeled *Likely AI-generated*).
- **Raw Output**: Real-valued scalar logit passed through a standard sigmoid activation function to compute the uncalibrated model score `[0.0, 1.0]`.

---

## Model Source

- **Original Paper**: *"Towards Universal Fake Image Detectors that Generalize Across Generative Models"* (CVPR 2023)  
  Authors: Utkarsh Ojha, Yuheng Li, Yong Jae Lee (University of Wisconsin–Madison)
- **Official Repository**: [WisconsinAIVision/UniversalFakeDetect](https://github.com/WisconsinAIVision/UniversalFakeDetect)
- **Foundational Backbone**: OpenAI CLIP (`ViT-L/14`) via official PyTorch repository: [openai/CLIP](https://github.com/openai/CLIP)
- **Checkpoint Host**: Verified mirror on Hugging Face Hub (`siddharthksah/deepsafe-weights`)

---

## Dataset

The platform includes a dedicated evaluation dataset stored in `dataset/` with strict provenance tracked in `dataset/metadata.json`:

- **Real Images (`dataset/real/`)**: Exactly 10 authentic photographic images (`real01.jpg` – `real10.jpg`) sourced from the LSUN and ImageNet validation sets (birds, horses, cars, airplanes, dogs, cats, cows, boats, chairs, tables).
- **AI Images (`dataset/ai/`)**: Exactly 10 synthetic images (`ai01.png` – `ai10.png`) generated by Progressive Growing of GANs (ProGAN / PGGAN) matching the exact evaluation benchmark from the CVPR 2023 UniversalFakeDetect study.
- **Ethical Integrity**: No images of identifiable private individuals or synthetic face swaps are used. All test subjects are natural scenes, animals, transport, and room furniture.

---

## Evaluation Method

1. When `/evaluate` is triggered, the backend loads the ground truth from `dataset/metadata.json`.
2. Each of the 20 images is processed through the active `UniversalFakeDetector` pipeline.
3. The detector outputs a raw logit and sigmoid model score.
4. Binary predictions (0 = Real, 1 = AI-generated) are compared against ground truth.
5. Metrics are calculated using `scikit-learn` and stored in `results/evaluation.json` with UTC timestamps.

---

## Metrics

- **Accuracy**: $(TP + TN) / (TP + TN + FP + FN)$
- **Precision**: $TP / (TP + FP)$ (Positive Predictive Value)
- **Recall**: $TP / (TP + FN)$ (Sensitivity)
- **F1 Score**: $2 \times \frac{\text{Precision} \times \text{Recall}}{\text{Precision} + \text{Recall}}$
- **Confusion Matrix**:
  $$\begin{bmatrix} TN & FP \\ FN & TP \end{bmatrix}$$
  where Negative = REAL and Positive = AI-GENERATED.

---

## Installation

### Prerequisites

- Python 3.10 to 3.13
- Node.js v18+ and npm
- Optional: NVIDIA GPU with CUDA support (CPU inference is fully supported)

### Backend Setup

```bash
# 1. Open a terminal in the project root directory
cd d:/deepfake

# 2. Install backend Python dependencies
pip install -r backend/requirements.txt
pip install git+https://github.com/openai/CLIP.git
```

### Frontend Setup

```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Install Node dependencies
npm install
```

---

## Running the Application

### 1. Start the Backend API

```bash
# From d:/deepfake:
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

The FastAPI backend will initialize the CLIP ViT-L/14 backbone and classification weights once and listen on `http://127.0.0.1:8000`. You can inspect interactive documentation at `http://127.0.0.1:8000/docs`.

### 2. Start the Frontend Development Server

```bash
# From d:/deepfake/frontend:
npm run dev
```

Open `http://localhost:5173` in any modern web browser.

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Returns backend status, device (CUDA/CPU), and model state |
| `GET` | `/model-info` | Returns model architecture, checkpoint, and operational limits |
| `POST` | `/predict` | Multipart upload running genuine model inference on an image |
| `POST` | `/evaluate` | Executes evaluation across all 20 benchmark images |
| `GET` | `/evaluation` | Retrieves cached or freshly computed evaluation metrics |
| `GET` | `/dataset-images/...` | Serves static evaluation benchmark thumbnails |

---

## Folder Structure

```
deepfake/
├── backend/
│   ├── weights/
│   │   └── fc_weights.pth          # UnivFD pretrained linear head weights
│   ├── detector.py                 # Core reusable detector service (singleton)
│   ├── preprocessing.py            # Image validation and transformation pipeline
│   ├── evaluation.py               # 20-image evaluation logic & metrics
│   ├── schemas.py                  # Pydantic request and response schemas
│   ├── main.py                     # FastAPI application and route endpoints
│   └── requirements.txt            # Python dependencies
├── dataset/
│   ├── real/                       # Exactly 10 real photographs (real01.jpg - real10.jpg)
│   ├── ai/                         # Exactly 10 AI synthetic images (ai01.png - ai10.png)
│   └── metadata.json               # Full provenance and ground truth tracking
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx          # Header with live backend status
│   │   │   ├── Footer.jsx          # Academic context & disclaimers
│   │   │   ├── ImageUploader.jsx   # Drag-and-drop & file selection
│   │   │   ├── ImagePreview.jsx    # Image preview with size & format badges
│   │   │   ├── PredictionCard.jsx  # Primary detection result & score display
│   │   │   ├── ScoreMeter.jsx      # Visual 0.0 - 1.0 threshold progress meter
│   │   │   ├── LoadingState.jsx    # Indeterminate neural inference spinner
│   │   │   ├── ErrorState.jsx      # Accessible error alerts with retry
│   │   │   ├── MetricCard.jsx      # Stat display for accuracy, precision, F1
│   │   │   ├── ConfusionMatrix.jsx # 2x2 contingency matrix
│   │   │   └── EvaluationTable.jsx # 20-image individual predictions table
│   │   ├── pages/
│   │   │   ├── Home.jsx            # Hero overview & feature highlights
│   │   │   ├── Detector.jsx        # Image upload & inference interface
│   │   │   ├── Evaluation.jsx      # Experimental evaluation dashboard
│   │   │   └── HowItWorks.jsx      # Educational guide & ethics statement
│   │   ├── services/
│   │   │   └── api.js              # Fetch client communicating with FastAPI
│   │   ├── App.jsx                 # Routing configuration
│   │   ├── main.jsx                # React entry point
│   │   └── index.css               # Tailwind CSS styles & accessible focus rings
│   ├── index.html                  # HTML template with dark theme classes
│   ├── vite.config.js              # Vite server & API proxy configuration
│   └── package.json                # Frontend dependencies & build scripts
├── results/
│   └── evaluation.json             # Persisted 20-image experiment metrics
├── .env.example                    # Environment variable template
└── README.md                       # Complete documentation
```

---

## Limitations

Synthetic media detection is an active research field with real-world complexities:

- **Generator Drift**: Detectors may show lower sensitivity on novel diffusion architectures or custom checkpoints that differ from training sets.
- **Social Media Compression**: Lossy JPEG compression, resizing, and platform re-encoding remove high-frequency generative artifacts.
- **Screenshots & Resampling**: Screen captures resample pixel grids, altering foundational spatial gradients.
- **Adversarial Perturbations**: Specialized adversarial noise can deliberately shift visual embeddings across the linear decision boundary.

---

## Ethical Use

- **Research & Education**: DeepVision is strictly intended for educational demonstration and academic research.
- **No Face Swapping or Deepfake Generation**: This repository contains defensive detection tools only; no generation algorithms are provided.
- **Responsible Disclosure**: Predictions provide statistical evidence rather than definitive proof.

---

## Troubleshooting

- **`CUDA out of memory`**: Set `DEEPVISION_DEVICE=cpu` in `.env` or initialize with `UniversalFakeDetector(force_cpu=True)`.
- **`ModuleNotFoundError: No module named 'clip'`**: Ensure OpenAI CLIP is installed via `pip install git+https://github.com/openai/CLIP.git`.
- **`Port 8000 already in use`**: Run Uvicorn on another port (e.g. `--port 8001`) and update `target` in `frontend/vite.config.js`.

---

## Future Improvements

- Multi-model ensemble combining frequency-domain analysis (DCT/FFT spectrum) with CLIP semantic embeddings.
- Explainability heatmaps via attention rollout or Grad-CAM to highlight suspicious visual regions.
- Batch image upload for evaluating custom user test folders.
