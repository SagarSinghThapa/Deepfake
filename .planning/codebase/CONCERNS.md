# Concerns, Limitations & Technical Debt

## Model Generalization & Benchmark Scope
- **Custom CNN V2**: Achieved `57.57%` best validation accuracy (1,605 val images) and `45.0%` (`9/20`) on the 20-image benchmark; retained strictly as an experimental baseline.
- **Small Benchmark**: The 20-image held-out set (`10 Real + 10 AI`) is a small experimental benchmark and does not establish real-world detector accuracy.

## Legacy Artifacts
- `backend/custom_cnn/model.py`, `train.py`, `backend/weights/custom_cnn_best.pth`, and `custom_cnn_v1_contaminated.pth` remain on disk for historical reference and are not used by the active `CustomCNNDetector`.

## Build & Tooling Notes
- `npm --prefix frontend run build` emits a chunk-size warning for `dist/assets/index-*.js` (~866 KB) because all pages/Recharts are bundled in one chunk.
- No automated CI pipeline or formal `pytest` suite is configured; verification relies on `TestClient` scripts and `vite build`.
