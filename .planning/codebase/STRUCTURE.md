# Repository Structure

- `backend/`
  - `main.py` — FastAPI app, CORS, lifespan warmup, REST endpoints
  - `detector.py` — `UniversalFakeDetector` (CLIP ViT-L/14 + linear head)
  - `evaluation.py` — 20-image benchmark runner and JSON persistence
  - `preprocessing.py` — Upload validation (JPEG/PNG/WEBP, 10 MB limit, EXIF orientation, RGB)
  - `schemas.py` — Pydantic request/response models
  - `custom_cnn/` — `model_v2.py` (`CustomCNNV2`), `inference.py`, `config.py`, `dataset.py`, `train_v2.py`, `augment.py`, legacy `model.py`/`train.py`
  - `weights/` — `fc_weights.pth`, `custom_cnn_v2_best.pth`, `custom_cnn_v2_latest.pth`, legacy `custom_cnn_v1_contaminated.pth`
- `frontend/src/`
  - `App.jsx` — Router & layout
  - `services/api.js` — Fetch client for `/api/*`
  - `pages/` — `Home.jsx`, `Detector.jsx`, `Models.jsx`, `Evaluation.jsx`, `HowItWorks.jsx`
  - `components/` — `Navbar.jsx`, `ComparePredictionCards.jsx`, `CNNVisualization.jsx`, `UnivFDVisualization.jsx`, `CompareVisualization.jsx`, `TrainingCharts.jsx`, `ConfusionMatrix.jsx`, `EvaluationTable.jsx`, `ComparativeEvaluationTable.jsx`, `ScoreMeter.jsx`, `ImageUploader.jsx`, `ImagePreview.jsx`
- `dataset/` — 20 held-out benchmark images (`real/`, `ai/`, `metadata.json`)
- `dataset_v2/` — Leakage-free training/validation corpus (6,375 train / 1,605 val, gitignored)
- `results/` — `comparison.json`, `cnn_training_history_v2.json`, `cnn_training_summary_v2.json`, `dataset_v2_verification.json`
- Docs: `README.md`, `VIVA_NOTES.md`, `PRESENTATION_DEMO.md`, `ARCHITECTURE_NOTES.md`
