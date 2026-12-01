import os
import json
import logging
from contextlib import asynccontextmanager
from typing import Optional
from fastapi import FastAPI, UploadFile, File, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

from backend.schemas import (
    HealthResponse,
    SingleModelPrediction,
    ComparePredictionResponse,
    DualModelsInfoResponse,
    ComparativeEvaluationResponse,
    EvaluationResponse
)
from backend.detector import get_detector
from backend.custom_cnn.inference import get_custom_cnn_detector
from backend.preprocessing import load_and_validate_image, ImageValidationError
from backend.evaluation import (
    run_evaluation,
    get_latest_evaluation,
    run_comparative_evaluation,
    get_latest_comparative_evaluation,
    DATASET_DIR
)

# Configure structured logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("deepvision.api")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Warm up both models once at startup
    logger.info("Initializing DeepVision dual-model backend...")
    univfd = get_detector()
    custom_cnn = get_custom_cnn_detector()
    logger.info(f"UnivFD loaded: {univfd.is_loaded} on {univfd.device}")
    logger.info(f"Custom CNN loaded: {custom_cnn.is_loaded} on {custom_cnn.device}")
    yield
    logger.info("DeepVision backend shutting down.")

app = FastAPI(
    title="DeepVision V2 API",
    description="Comparative AI-Generated Image Detection Platform (Custom CNN vs. UniversalFakeDetect)",
    version="2.0.0",
    lifespan=lifespan
)

# CORS configuration restricted to local React Vite development server
ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"]
)

# Mount dataset directory for image previews on evaluation page
if os.path.exists(DATASET_DIR):
    app.mount("/dataset-images", StaticFiles(directory=DATASET_DIR), name="dataset-images")


@app.get("/health", response_model=HealthResponse, tags=["System"])
def health_check():
    """Returns backend and dual detector operational status."""
    univfd = get_detector()
    custom_cnn = get_custom_cnn_detector()
    both_loaded = univfd.is_loaded and custom_cnn.is_loaded
    return {
        "status": "ok",
        "model_loaded": both_loaded,
        "device": str(univfd.device),
        "model": "UniversalFakeDetect + Custom CNN",
        "models_available": ["Custom CNN", "UniversalFakeDetect"]
    }


@app.get("/models", response_model=DualModelsInfoResponse, tags=["Models"])
def get_both_models_info():
    """Returns detailed architecture, training, and parameter information for both models."""
    univfd = get_detector()
    custom_cnn = get_custom_cnn_detector()
    
    univfd_info = univfd.get_info()
    univfd_info["badge"] = "PRETRAINED BASELINE"
    univfd_info["secondary_badge"] = "CLIP ViT-L/14"
    univfd_info["trained_by_project"] = False
    univfd_info["pretrained"] = True

    return {
        "custom_cnn": custom_cnn.get_info(),
        "univfd": univfd_info
    }


@app.post("/predict/custom-cnn", response_model=SingleModelPrediction, tags=["Inference"])
async def predict_custom_cnn(
    file: UploadFile = File(...),
    include_activations: bool = Query(False, description="Return layer-wise feature dimensions and mean activations")
):
    """Executes inference using only the Custom CNN (Trained From Scratch)."""
    if not file:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No file uploaded.")

    try:
        content = await file.read()
        image = load_and_validate_image(content)
    except ImageValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    try:
        cnn_detector = get_custom_cnn_detector()
        return cnn_detector.predict(image, return_activations=include_activations)
    except Exception as e:
        logger.error(f"Custom CNN prediction failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Custom CNN could not analyze this image."
        )


@app.post("/predict/univfd", response_model=SingleModelPrediction, tags=["Inference"])
async def predict_univfd(file: UploadFile = File(...)):
    """Executes inference using only UniversalFakeDetect (CLIP ViT-L/14 Pretrained Baseline)."""
    if not file:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No file uploaded.")

    try:
        content = await file.read()
        image = load_and_validate_image(content)
    except ImageValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    try:
        univfd = get_detector()
        return univfd.predict(image)
    except Exception as e:
        logger.error(f"UnivFD prediction failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="UniversalFakeDetect could not analyze this image."
        )


@app.post("/predict/compare", response_model=ComparePredictionResponse, tags=["Inference"])
async def predict_compare(
    file: UploadFile = File(...),
    include_activations: bool = Query(True, description="Include CNN layer activation summaries")
):
    """
    Executes BOTH models on the exact same validated image and computes
    agreement/disagreement alongside individual model scores and measured inference times.
    """
    if not file:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No file uploaded.")

    try:
        content = await file.read()
        image = load_and_validate_image(content)
    except ImageValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    try:
        cnn_detector = get_custom_cnn_detector()
        univfd_detector = get_detector()

        cnn_res = cnn_detector.predict(image, return_activations=include_activations)
        univfd_res = univfd_detector.predict(image)

        agrees = (cnn_res["label"] == univfd_res["label"])
        if agrees:
            agreement_text = f"Models Agree: Both classify this image as {cnn_res['display_label']}."
            shared_label = cnn_res["label"]
        else:
            agreement_text = (
                f"Models Disagree: Custom CNN predicts '{cnn_res['display_label']}' "
                f"while UnivFD predicts '{univfd_res['display_label']}'."
            )
            shared_label = None

        return {
            "custom_cnn": cnn_res,
            "univfd": univfd_res,
            "agreement": agrees,
            "agreement_text": agreement_text,
            "shared_label": shared_label
        }
    except Exception as e:
        logger.error(f"Comparative prediction failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Dual-model analysis failed on the server."
        )


@app.post("/predict", tags=["Inference"])
async def predict_default(file: UploadFile = File(...)):
    """Default prediction endpoint (executes both models for rich comparative UI)."""
    return await predict_compare(file, include_activations=True)


@app.post("/evaluate/compare", response_model=ComparativeEvaluationResponse, tags=["Evaluation"])
def trigger_comparative_evaluation():
    """
    Evaluates BOTH models against the exact same 20 held-out images
    (10 real + 10 AI) and calculates full metrics for each.
    """
    try:
        return run_comparative_evaluation()
    except Exception as e:
        logger.error(f"Comparative evaluation failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Comparative evaluation failed: {str(e)}"
        )


@app.get("/evaluate/compare", response_model=ComparativeEvaluationResponse, tags=["Evaluation"])
def get_comparative_evaluation():
    """Retrieves or executes the latest comparative evaluation results for both models."""
    try:
        return get_latest_comparative_evaluation()
    except Exception as e:
        logger.error(f"Failed to fetch comparative evaluation: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to load comparative evaluation results."
        )


@app.post("/evaluate", tags=["Evaluation"])
def trigger_evaluation():
    """Legacy endpoint for UnivFD evaluation (runs both internally)."""
    return run_evaluation()


@app.get("/evaluation", tags=["Evaluation"])
def get_evaluation():
    """Legacy endpoint for UnivFD evaluation results."""
    return get_latest_evaluation()


@app.get("/model-info", tags=["Model"])
def model_info():
    """Returns backward-compatible UnivFD model info."""
    detector = get_detector()
    base_info = detector.get_info()
    base_info["limitations"] = [
        "Unseen generator architectures may exhibit varying detection sensitivities.",
        "Heavy post-processing, social media recompression, or extreme resizing can degrade accuracy.",
        "Model scores are empirical indicators rather than legal or absolute proof of authenticity.",
        "Screenshots, scans, and composite collages may cause ambiguous visual feature distributions.",
        "Performance may vary depending on visual domain (e.g. photorealistic vs. stylized CGI)."
    ]
    return base_info


@app.get("/training/history", tags=["Models"])
def get_training_history():
    """Returns the recorded epoch metrics and training progression for Custom CNN V2."""
    history_path = os.path.join(ROOT_DIR, "results", "cnn_training_history_v2.json")
    if os.path.exists(history_path):
        with open(history_path, "r", encoding="utf-8") as f:
            return json.load(f)
    custom_cnn = get_custom_cnn_detector()
    return custom_cnn.load_history()

