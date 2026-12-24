from typing import Optional
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from app.schemas.detection_schema import DetectionResponse
from app.services.detection_service import run_detection
from app.core.security import verify_internal_key

router = APIRouter(
    prefix="/api/v1/detect",
    tags=["Detection"],
    dependencies=[Depends(verify_internal_key)],
)

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_BYTES = 10 * 1024 * 1024


@router.post("", response_model=DetectionResponse)
async def detect_issue(
    file: UploadFile = File(...),
    category_hint: Optional[str] = Form(default=None),
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Unsupported image format.")

    contents = await file.read()
    if len(contents) > MAX_BYTES:
        raise HTTPException(status_code=400, detail="Image exceeds 10 MB limit.")

    return run_detection(contents, category_hint=category_hint)