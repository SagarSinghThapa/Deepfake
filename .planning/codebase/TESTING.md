# Testing & Verification

## Backend Verification
- Tested via `fastapi.testclient.TestClient(app)` covering:
  - `GET /health`, `GET /models`, `GET /training/history`, `GET /evaluate/compare`, `GET /evaluation`
  - `POST /predict/compare` across `JPEG`, `PNG`, `WEBP`
  - `POST /predict/custom-cnn`, `POST /predict/univfd`, `POST /predict`
  - Invalid file rejection (`400 Bad Request` on plain text)

## Frontend Build
- Verified with `npm --prefix frontend run build` (Vite production bundle).

## Data Leakage Verification
- `results/dataset_v2_verification.json` records `0` exact SHA-256 and `0` perceptual dHash overlaps between `dataset_v2` (6,375 train / 1,605 val) and the 20-image held-out benchmark (`dataset/`).
