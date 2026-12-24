from typing import List, Optional
from pydantic import BaseModel, Field


class CandidateIncident(BaseModel):
    incident_id: str
    category: str
    latitude: float
    longitude: float
    status: str = "submitted"
    hours_since_reported: float = 0.0
    embedding: Optional[List[float]] = None


class SimilarityRequest(BaseModel):
    category: str
    latitude: float
    longitude: float
    embedding: List[float]
    candidates: List[CandidateIncident] = []
    radius_meters: float = 250.0
    max_time_hours: float = 168.0


class PriorityRequest(BaseModel):
    severity: float = Field(..., ge=0, le=100)
    damage_extent: float = Field(..., ge=0, le=100)
    report_frequency: float = Field(..., ge=0, le=100)
    location_importance: float = Field(..., ge=0, le=100)
    citizen_confirmations: float = Field(..., ge=0, le=100)
    unresolved_hours: float = Field(0.0, ge=0)
    accessibility_impact: float = Field(50.0, ge=0, le=100)