from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class HealthResponse(BaseModel):
    status: str = Field(..., example="ok")
    model_loaded: bool = Field(..., example=True)
    device: str = Field(..., example="cuda")
    model: str = Field(..., example="UniversalFakeDetect")

class PredictResponse(BaseModel):
    label: str = Field(..., example="ai_generated")
    display_label: str = Field(..., example="Likely AI-generated")
    score: float = Field(..., example=0.9998)
    raw_logit: float = Field(..., example=8.4170)
    threshold: float = Field(0.5, example=0.5)
    model: str = Field(..., example="UniversalFakeDetect")
    architecture: str = Field(..., example="CLIP ViT-L/14 + Linear Classification Head")
    device: str = Field(..., example="cuda")
    disclaimer: str = Field(
        "This result is model-based evidence, not definitive proof of image authenticity."
    )

class ModelInfoResponse(BaseModel):
    name: str
    paper: str
    authors: str
    architecture: str
    backbone: str
    checkpoint: str
    classification_threshold: float
    device: str
    device_available_cuda: bool
    model_loaded: bool
    supported_formats: List[str]
    max_file_size_mb: int
    score_interpretation: str
    limitations: List[str]

class EvaluationItemResult(BaseModel):
    filename: str
    folder: str
    ground_truth: str
    ground_truth_label: str
    predicted_label: str
    display_prediction: str
    display_label: str
    model_score: float
    raw_logit: float
    is_correct: bool
    result_status: str
    subject: str
    category: str
    generator: str
    source: str

class ConfusionMatrixData(BaseModel):
    matrix: List[List[int]]
    labels: Dict[str, List[str]]
    tn: int
    fp: int
    fn: int
    tp: int

class EvaluationResponse(BaseModel):
    timestamp: str
    model_info: Dict[str, Any]
    total: int
    total_real: int
    total_ai: int
    correct: int
    incorrect: int
    accuracy: float
    precision: float
    recall: float
    f1: float
    confusion_matrix: ConfusionMatrixData
    results: List[EvaluationItemResult]
