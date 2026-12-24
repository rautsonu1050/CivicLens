from fastapi import APIRouter
from app.core.config import settings

router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check():
    return {
        "success": True,
        "status": "ok",
        "service": settings.app_name,
        "version": settings.version,
        "weights_configured": bool(settings.yolo_weights_path),
    }