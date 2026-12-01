# External Integrations & Data Flow

## Pretrained Model Weights
- **OpenAI CLIP ViT-L/14**: Loaded via `clip.load("ViT-L/14", device=...)` in `backend/detector.py`.
- **UniversalFakeDetect Linear Head**: `backend/weights/fc_weights.pth` (768 → 1 linear probe). Falls back to `huggingface_hub.hf_hub_download(repo_id="siddharthksah/deepsafe-weights", filename="universalfakedetect/fc_weights.pth")` if missing locally.
- **Custom CNN V2 Checkpoint**: Local trained weights at `backend/weights/custom_cnn_v2_best.pth`.

## Frontend ↔ Backend Proxy
- **Vite Dev Proxy** (`frontend/vite.config.js`): Proxies `/api/*` → `http://127.0.0.1:8000/*` (rewriting `/api` prefix).
- **Static Dataset Serving**: FastAPI mounts `dataset/` at `/dataset-images` (`frontend` fetches `/api/dataset-images/{real|ai}/{filename}`).

## API Endpoints (`backend/main.py`)
- `GET /health` — Backend status, `model_loaded`, `device` (`cuda` / `cpu`)
- `GET /models` — Metadata and specs for Custom CNN V2 and UniversalFakeDetect
- `GET /training/history` — Custom CNN V2 epoch metrics (`results/cnn_training_history_v2.json`)
- `POST /predict/compare`, `POST /predict`, `POST /predict/custom-cnn`, `POST /predict/univfd`
- `GET /evaluate/compare`, `POST /evaluate/compare`, `GET /evaluation`, `POST /evaluate`
