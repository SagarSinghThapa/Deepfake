from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class HealthResponse(BaseModel):
    status: str = Field(..., example="ok")
    model_loaded: bool = Field(..., example=True)
    device: str = Field(..., example="cuda")
    model: str = Field(..., example="UniversalFakeDetect + Custom CNN")
    models_available: List[str] = Field(default_factory=lambda: ["Custom CNN", "UniversalFakeDetect"])

class SingleModelPrediction(BaseModel):
    label: str = Field(..., example="ai_generated")
    display_label: str = Field(..., example="Likely AI-generated")
    score: float = Field(..., example=0.9998)
    raw_logit: float = Field(..., example=8.4170)
    threshold: float = Field(0.5, example=0.5)
    inference_ms: float = Field(..., example=12.5)
    model: str = Field(..., example="UniversalFakeDetect")
    model_type: Optional[str] = None
    training_type: Optional[str] = None
    architecture: str = Field(..., example="CLIP ViT-L/14 + Linear Classification Head")
    device: str = Field(..., example="cuda")
    parameters: Optional[int] = None
    disclaimer: str = Field(
        "This result is model-based evidence, not definitive proof of image authenticity."
    )
    activations: Optional[List[Dict[str, Any]]] = None

class ComparePredictionResponse(BaseModel):
    custom_cnn: SingleModelPrediction
    univfd: SingleModelPrediction
    agreement: bool
    agreement_text: str
    shared_label: Optional[str] = None

class DualModelsInfoResponse(BaseModel):
    custom_cnn: Dict[str, Any]
    univfd: Dict[str, Any]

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
    inference_ms: Optional[float] = None

class ConfusionMatrixData(BaseModel):
    matrix: List[List[int]]
    labels: Dict[str, List[str]]
    tn: int
    fp: int
    fn: int
    tp: int

class SingleModelEvaluation(BaseModel):
    model_name: str
    model_type: str
    accuracy: float
    precision: float
    recall: float
    f1: float
    correct: int
    incorrect: int
    total: int
    avg_inference_ms: float
    confusion_matrix: ConfusionMatrixData
    results: List[EvaluationItemResult]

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

class ComparativeEvaluationResponse(BaseModel):
    timestamp: str
    dataset: Dict[str, int]
    custom_cnn: SingleModelEvaluation
    univfd: SingleModelEvaluation
    comparison_summary: Dict[str, Any]
