# Coding Conventions & Standards

## Scientific Honesty & Terminology
- **Never** claim definitive proof of authenticity or 100% real-world accuracy.
- Use **"Likely real"** / **"Likely AI-generated"** and **"Model Score"** (never "Confidence Probability" or "Certainty").
- Never fabricate scores, use `Math.random()`, or average scores between models.

## Backend Conventions
- Pydantic schemas in `backend/schemas.py` enforce response structure.
- Image uploads are validated via `load_and_validate_image()` (`ImageValidationError` → HTTP `400`).
- Models load once via singleton getters (`get_detector()`, `get_custom_cnn_detector()`).

## Frontend Conventions
- Dark research theme (`#0B0F19` background, `slate-900` cards, `indigo`/`violet` accents).
- `Navbar.jsx` polls `/health` (`3s` when offline/starting, `15s` when online) and displays `CUDA READY`, `CPU MODE`, or `BACKEND OFFLINE`.
- `CNNVisualization.jsx` and `UnivFDVisualization.jsx` respect `prefers-reduced-motion` and clean up timers on unmount.
