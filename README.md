# DeepVision V2 — Comparative AI-Generated Image Detection Platform

An educational and university research web platform comparing **TWO fundamentally different machine learning approaches** for detecting AI-generated synthetic imagery:

1. **Model A — Custom CNN (Trained From Scratch)**: A 4-stage convolutional neural network (389,153 parameters) designed and trained entirely from scratch on a curated 1,600-image dataset without any pretrained weights or transfer learning.
2. **Model B — UniversalFakeDetect (Pretrained Baseline)**: The CVPR 2023 foundational architecture by Ojha et al., utilizing OpenAI's frozen **CLIP ViT-L/14** visual transformer backbone (304M+ parameters) coupled with a pretrained linear probe head.

---

## The Central Research Question

> *"How does a compact convolutional neural network trained strictly from scratch compare with a massive pretrained foundation model when identifying AI-generated images across unseen categories?"*

DeepVision V2 answers this question through:
- **Simultaneous Dual Inference**: Upload an image once to execute both models side-by-side, comparing raw logits, calibrated model scores, inference times, and consensus agreement.
- **Controlled 20-Image Benchmark Experiment**: Evaluated on 10 authentic photographs and 10 synthetic images held out with **zero data leakage**.
- **Empirical Metrics**: Side-by-side Accuracy, Precision, Recall, F1 scores, dual 2×2 Confusion Matrices, and interactive layer-by-layer architectural visualizations.

---

## Architectural Comparison & Benchmark Results

| Feature / Metric | Model A: Custom CNN | Model B: UniversalFakeDetect | Comparison / Takeaway |
| :--- | :--- | :--- | :--- |
| **Origin** | Trained from Scratch | Pretrained Foundation Baseline | Our model vs. Foundation model |
| **Backbone Architecture** | 4-Stage ConvNet (Conv-BN-ReLU-Pool) | OpenAI CLIP ViT-L/14 (24 Transformer Layers) | Spatial feature hierarchy vs Self-attention |
| **Parameters** | **389,153** (1.5 MB) | **304,000,000+** (~1.2 GB) | Custom CNN is **781× smaller** |
| **Pretrained Weights** | **None** (Strictly zero transfer learning) | 400M internet image-text pairs (CLIP) | Task-specific training vs Foundational prior |
| **Training Dataset** | 1,600 images (800 Real, 800 AI) | Trained on ProGAN (UnivFD head) | Compact academic training |
| **Avg Inference Latency** | **10.2 ms** (CUDA) | **100.8 ms** (CUDA) | Custom CNN is **9.9× faster** |
| **Benchmark Accuracy** | **50.0%** (10 / 20 correct) | **100.0%** (20 / 20 correct) | UnivFD demonstrates universal transfer |
| **Precision (AI)** | 0.5000 | 1.0000 | Custom CNN exhibits false-positive tendency |
| **Recall (Sensitivity)** | 0.8000 | 1.0000 | Custom CNN detects 8/10 AI samples |
| **F1 Score** | 0.6154 | 1.0000 | Harmonic mean of precision & recall |
| **Confusion Matrix** | `[[TN=2, FP=8], [FN=2, TP=8]]` | `[[TN=10, FP=0], [FN=0, TP=10]]` | See detailed breakdown below |

### Key Scientific Finding
- **UniversalFakeDetect** achieves 100% accuracy on out-of-domain categories because CLIP's 400M pretraining representations capture subtle statistical invariances that transfer seamlessly across generator architectures.
- **Custom CNN** achieves ~10 ms inference and successfully captures generative artifacts (80% recall), but exhibits false positives on unseen natural photograph categories due to the sample efficiency limits of training from scratch on 1,600 images.

---

## Dataset Integrity & Leakage Prevention

To ensure strict academic validity, all image partitions are non-overlapping:

- **Training Set** (`dataset/training/`): 1,600 images (800 Real + 800 AI across 10 non-person categories: *bicycle, bus, motorbike, sofa, train, tvmonitor, pottedplant, sheep, bottle, boat*).
- **Validation Set** (`dataset/validation/`): 400 images (200 Real + 200 AI) used for early stopping and checkpointing.
- **Held-Out Evaluation Set** (`dataset/real/`, `dataset/ai/`): Exactly **10 real** and **10 AI-generated** images.
- **Zero-Leakage Verification**: SHA-256 hash checks confirmed **0 overlapping images** between training/validation and the 20 benchmark test samples. Documented in `dataset/training_metadata.json`.

---

## System Architecture

```
                          ┌─────────────────────────────────────────────────────────┐
                          │                      User Browser                       │
                          │   (React + Vite + Tailwind CSS + Interactive Canvases)  │
                          └────────────────────────────┬────────────────────────────┘
                                                       │ HTTP REST (JSON / Multipart)
                                                       ▼
                          ┌─────────────────────────────────────────────────────────┐
                          │                     FastAPI Backend                     │
                          │        (Asynchronous routes, CORS, Static Serving)      │
                          └────────────────────────────┬────────────────────────────┘
                                                       │
                           ┌───────────────────────────┴───────────────────────────┐
                           ▼                                                       ▼
              ┌─────────────────────────┐                             ┌─────────────────────────┐
              │   POST /predict/compare │                             │   GET /evaluate/compare │
              └────────────┬────────────┘                             └────────────┬────────────┘
                           │                                                       │
                           ▼                                                       ▼
              ┌─────────────────────────────────────────────────────────────────────────────────┐
              │                    Preprocessing Pipeline (PIL & Torchvision)                   │
              │             (RGB conversion, EXIF normalization, 224x224 Bicubic resize)        │
              └────────────────────────────┬────────────────────────────────────────────────────┘
                                           │
                    ┌──────────────────────┴──────────────────────┐
                    ▼                                             ▼
       ┌───────────────────────────────┐             ┌───────────────────────────────┐
       │     MODEL A: CUSTOM CNN       │             │   MODEL B: UNIVERSALFAKEDETECT│
       │     (Trained from Scratch)    │             │      (Pretrained Baseline)    │
       ├───────────────────────────────┤             ├───────────────────────────────┤
       │ • Input: 3 x 224 x 224        │             │ • Input: 3 x 224 x 224        │
       │ • ConvBlock 1: 3  -> 32  (112)│             │ • CLIP ViT-L/14 Backbone      │
       │ • ConvBlock 2: 32 -> 64  (56) │             │ • 24 Transformer Layers       │
       │ • ConvBlock 3: 64 -> 128 (28) │             │ • 16x16 Patch Embeddings      │
       │ • ConvBlock 4: 128-> 256 (14) │             │ • 768-dim Visual Embedding    │
       │ • Global Average Pooling (GAP)│             │ • UnivFD Linear Probe Head    │
       │ • Dropout(0.4) + Linear(256->1│             │ • Scalar Logit -> Sigmoid     │
       ├───────────────────────────────┤             ├───────────────────────────────┤
       │ 389,153 params | ~10.2 ms     │             │ 304,000,000+ params | ~100 ms │
       └───────────────┬───────────────┘             └───────────────┬───────────────┘
                       │                                             │
                       └──────────────────────┬──────────────────────┘
                                              ▼
                                 ┌─────────────────────────┐
                                 │ Consensus & Comparison  │
                                 │ • Dual Model Scores     │
                                 │ • Agreement Status      │
                                 │ • Latency & Activation  │
                                 └─────────────────────────┘
```

---

## Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React icons, Recharts, React Router.
- **Backend**: Python 3.10+, FastAPI, Uvicorn, Pydantic, Pillow, NumPy, Scikit-learn.
- **Machine Learning**:
  - PyTorch 2.x (CUDA with automated CPU fallback).
  - OpenCLIP / CLIP ViT-L/14 visual encoder.
  - UniversalFakeDetect linear head (`fc_weights.pth`).
  - Custom CNN (`custom_cnn_best.pth`).

---

## Installation & Setup

### Prerequisites
- Python 3.10 or higher
- Node.js 18 or higher & npm
- NVIDIA GPU recommended (CUDA support detected automatically; runs smoothly on CPU)

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/deepvision.git
cd deepvision
```

### 2. Backend Setup
```bash
# Create and activate virtual environment
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux / macOS:
# source venv/bin/activate

# Install Python dependencies
pip install -r backend/requirements.txt
```

Verify backend weights exist:
- `backend/weights/fc_weights.pth` (UnivFD pretrained head)
- `backend/weights/custom_cnn_best.pth` (Our trained CNN weights)

### 3. Frontend Setup
```bash
cd frontend
npm install
cd ..
```

---

## Running the Application

### Option A: Development Mode (Two Terminals)

**Terminal 1 — Backend:**
```bash
# From workspace root
uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```
API Documentation will be live at `http://127.0.0.1:8000/docs`.

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Retraining the Custom CNN from Scratch

If you wish to re-run the training pipeline:

```bash
# Re-run training from scratch (15 epochs)
python -m backend.custom_cnn.train

# Output artifacts will be saved to:
# - backend/weights/custom_cnn_best.pth
# - results/cnn_training_history.json
```

---

## API Endpoints

### Inference
- `POST /predict/compare`: Uploads an image and runs **both models** simultaneously. Returns scores, logits, latency, and consensus agreement.
- `POST /predict/custom-cnn`: Runs Custom CNN inference only (optionally returns intermediate feature map activations with `?include_activations=true`).
- `POST /predict/univfd`: Runs UniversalFakeDetect inference only.
- `POST /predict`: Default endpoint (executes both models).

### Evaluation
- `GET /evaluate/compare`: Returns comparative benchmark metrics across the 20 held-out images.
- `POST /evaluate/compare`: Triggers a live re-evaluation of both models over the 20 benchmark images.
- `GET /training/history`: Returns epoch-by-epoch loss and accuracy curves for the Custom CNN training run.
- `GET /models`: Returns full architectural specifications and parameter counts for both models.
- `GET /health`: Returns backend status, device info (`cuda` or `cpu`), and model readiness.

---

## Ethical Standards & Responsible AI

- **Defensive Inspection Only**: DeepVision is built purely as a diagnostic tool. It contains **no generation code, face swapping, or impersonation tools**.
- **Probabilistic Evidence**: All predictions represent statistical evidence (`"Likely Real"` / `"Likely AI-generated"`) and must never be treated as absolute legal or forensic proof.
- **Privacy First**: All benchmark evaluation images depict non-sensitive subjects (animals, transport, architecture, interior furniture) to uphold strict privacy standards.

---

## License

This project is licensed under the MIT License for educational and academic research use.
UniversalFakeDetect weights and CLIP ViT-L/14 are subject to their respective open-source licenses (Ojha et al., CVPR 2023 / OpenAI).
