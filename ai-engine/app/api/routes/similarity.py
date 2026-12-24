from fastapi import APIRouter, UploadFile, File, Depends
from app.models.embedding_model import compute_image_embedding
from app.schemas.similarity_schema import SimilarityRequest, PriorityRequest
from app.services.similarity_service import find_potential_duplicates
from app.services.priority_service import calculate_priority
from app.core.security import verify_internal_key

router = APIRouter(
    prefix="/api/v1/similarity",
    tags=["Similarity & Priority"],
    dependencies=[Depends(verify_internal_key)],
)


@router.post("/embed")
async def embed_image(file: UploadFile = File(...)):
    contents = await file.read()
    vec = compute_image_embedding(contents)
    return {"success": True, "embedding": vec.tolist()}


@router.post("/match")
def match_duplicates(payload: SimilarityRequest):
    matches = find_potential_duplicates(payload)
    return {"success": True, "matches": matches}


@router.post("/priority")
def score_priority(payload: PriorityRequest):
    return {"success": True, **calculate_priority(payload)}