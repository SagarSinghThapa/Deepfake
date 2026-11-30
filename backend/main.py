import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, UploadFile, File, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.schemas import (
    HealthResponse,
    PredictResponse,
    ModelInfoResponse,
    EvaluationResponse
)
from backend.detector import get_detector
from backend.preprocessing import load_and_validate_image, ImageValidationError
from backend.evaluation import run_evaluation, get_latest_evaluation, DATASET_DIR

# Configure structured logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("deepvision.api")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Warm up model once on startup
    logger.info("Initializing DeepVision backend...")
    detector = get_detector()
    logger.info(f"Model loaded: {detector.is_loaded} on device: {detector.device}")
    yield
    logger.info("DeepVision backend shutting down.")

app = FastAPI(
    title="DeepVision API",
    description="Educational & Research API for AI-Generated Image Detection and Evaluation",
    version="1.0.0",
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
    """Returns backend and detector operational status."""
    detector = get_detector()
    return {
        "status": "ok",
        "model_loaded": detector.is_loaded,
        "device": str(detector.device),
        "model": "UniversalFakeDetect"
    }


@app.post("/predict", response_model=PredictResponse, tags=["Inference"])
async def predict_image(file: UploadFile = File(...)):
    """
    Receives an image file via multipart upload, validates integrity and size,
    and runs genuine inference with UniversalFakeDetect.
    """
    if not file:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No file uploaded.")

    try:
        content = await file.read()
        image = load_and_validate_image(content)
    except ImageValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Image read error: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to process uploaded image file. Please provide a valid JPG, PNG, or WEBP image."
        )

    try:
        detector = get_detector()
        result = detector.predict(image)
        return result
    except Exception as e:
        logger.error(f"Prediction failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="The detector could not analyze this image. Please try again."
        )


@app.post("/evaluate", response_model=EvaluationResponse, tags=["Evaluation"])
def trigger_evaluation():
    """
    Runs the 20-image experiment (10 real, 10 AI-generated) using the active detector,
    computes genuine accuracy, precision, recall, F1, and confusion matrix, and persists results.
    """
    try:
        results = run_evaluation()
        return results
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        logger.error(f"Evaluation failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Evaluation failed: {str(e)}"
        )


@app.get("/evaluation", response_model=EvaluationResponse, tags=["Evaluation"])
def get_evaluation():
    """
    Retrieves the most recent evaluation experiment results.
    If no evaluation has been run yet, runs it automatically.
    """
    latest = get_latest_evaluation()
    if latest is None:
        try:
            latest = run_evaluation()
        except Exception as e:
            logger.error(f"Could not auto-run evaluation: {e}")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No evaluation results found and initial run failed."
            )
    return latest


@app.get("/model-info", response_model=ModelInfoResponse, tags=["Model"])
def model_info():
    """
    Returns information regarding the detector architecture, checkpoint,
    licensing, inputs, and operational limitations.
    """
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
