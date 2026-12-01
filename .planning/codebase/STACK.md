# Technology Stack

## Languages & Runtimes
- **Python**: 3.13.3 (backend, ML inference, training, evaluation)
- **JavaScript (ES Modules / JSX)**: Node.js v24.19.0 (frontend SPA)

## Backend & Machine Learning (`backend/requirements.txt`)
- **Web Framework**: FastAPI, Uvicorn, Pydantic (`backend/schemas.py`)
- **Deep Learning**: PyTorch (`torch` with CUDA `cu130` support and automatic CPU fallback), `torchvision`
- **Foundation Vision Model**: OpenAI `clip` (`ViT-L/14`), `huggingface_hub`
- **Image Processing**: Pillow (`PIL`)
- **Evaluation & Metrics**: `scikit-learn`, `numpy`

## Frontend (`frontend/package.json`)
- **UI Library**: React 18 (`react`, `react-dom`)
- **Build Tool**: Vite 8 (`vite`, `@vitejs/plugin-react`)
- **Styling**: Tailwind CSS (`@tailwindcss/vite`)
- **Routing**: `react-router-dom`
- **Icons & Charts**: `lucide-react`, `recharts`
