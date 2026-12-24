from typing import List, Optional
from pydantic import BaseModel, Field


class BoundingBox(BaseModel):
    x1: int
    y1: int
    x2: int
    y2: int


class DetectionItem(BaseModel):
    class_name: str = Field(..., alias="class")
    confidence: float
    uncertainty: str
    bounding_box: BoundingBox
    polygon: Optional[List[List[int]]] = None

    model_config = {"populate_by_name": True}


class ImageQuality(BaseModel):
    is_sufficient: bool
    resolution: dict
    sharpness_score: float
    brightness_score: float
    warnings: List[str]


class SeverityAssessment(BaseModel):
    category: str
    score: float
    factors: dict
    explanation: str
    note: str = "Visual assessment only; not a physical dimension or accident probability."


class DetectionResponse(BaseModel):
    success: bool
    detections: List[DetectionItem]
    issue_categories: List[str]
    streetlight_classification: Optional[dict] = None
    requires_human_review: bool
    quality: ImageQuality
    severity: Optional[SeverityAssessment] = None
    processing_time_ms: int
    model_info: dict