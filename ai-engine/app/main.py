from fastapi import FastAPI
from app.core.config import settings
from app.api.routes.health import router as health_router
from app.api.routes.detection import router as detection_router
from app.api.routes.similarity import router as similarity_router

app = FastAPI(
    title=settings.app_name,
    version=settings.version,
    description="Computer Vision, Severity, Similarity, and Priority Scoring Engine for CivicLens.",
)

app.include_router(health_router)
app.include_router(detection_router)
app.include_router(similarity_router)