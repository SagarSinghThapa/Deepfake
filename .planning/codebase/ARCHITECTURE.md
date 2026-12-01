# System Architecture

## High-Level Flow
1. **Frontend (`frontend/src/`)**: React SPA with 5 routes (`/`, `/detector`, `/models`, `/evaluation`, `/how-it-works`).
2. **Backend (`backend/main.py`)**: FastAPI server loading both models once at startup (`lifespan` + singletons `get_detector()` and `get_custom_cnn_detector()`).
3. **Product Hierarchy**:
   - **Primary Pretrained Detector**: `UniversalFakeDetect` (`backend/detector.py`) — `CenterCrop(224)` + CLIP normalization → `CLIP ViT-L/14` → raw un-normalized `768-D` vector → `Linear(768, 1)` → Sigmoid.
   - **Experimental Baseline**: `Custom CNN V2` (`backend/custom_cnn/model_v2.py`, `inference.py`) — `SafeCenterCrop224` + ImageNet normalization → `HighPassStem` (`hp = x - avg_pool2d(x, 3)`) → 4 residual stages (`32→64→128→256`, 2 `BasicBlock`s/stage) → `AdaptiveAvgPool2d(1)` → `Dropout(0.3)` → `Linear(256, 1)` (2,796,161 params).

## Evaluation & Visualization
- **20-Image Benchmark (`backend/evaluation.py`)**: Evaluates both models on 10 real + 10 AI held-out images (`dataset/real/`, `dataset/ai/`) and persists to `results/comparison.json`.
- **Dynamic Visualizations (`frontend/src/pages/Models.jsx`)**: React/SVG step-by-step visualizers (`CNNVisualization.jsx`, `UnivFDVisualization.jsx`, `CompareVisualization.jsx`) synchronized with real backend inference.
