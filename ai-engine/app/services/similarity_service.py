import math
from typing import List, Dict, Any
import numpy as np
from app.models.embedding_model import compute_cosine_similarity

DEFAULT_DUPLICATE_WEIGHTS = {
    "image": 0.45,
    "geo": 0.25,
    "category": 0.20,
    "time": 0.10,
}


def haversine_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371000.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lon2 - lon1)
    a = math.sin(d_phi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2) ** 2
    return round(2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a)), 1)


def classify_match_outcome(score: float) -> tuple[str, str]:
    if score >= 0.75:
        return "high", "recommend_link"
    if score >= 0.45:
        return "medium", "authority_review"
    return "low", "treat_as_new"


def find_potential_duplicates(
    payload, weights: dict = DEFAULT_DUPLICATE_WEIGHTS
) -> List[Dict[str, Any]]:
    query_vec = np.array(payload.embedding, dtype=np.float32)
    matches: List[Dict[str, Any]] = []

    for candidate in payload.candidates:
        if candidate.status in {"resolved", "rejected"}:
            continue

        distance_m = haversine_meters(
            payload.latitude, payload.longitude, candidate.latitude, candidate.longitude
        )
        if distance_m > payload.radius_meters:
            continue

        geo_score = max(0.0, 1.0 - (distance_m / max(1.0, payload.radius_meters)))
        category_match = candidate.category == payload.category
        category_score = 1.0 if category_match else 0.0
        time_score = max(
            0.0, 1.0 - (max(0.0, candidate.hours_since_reported) / max(1.0, payload.max_time_hours))
        )

        if candidate.embedding and len(candidate.embedding) == len(query_vec):
            visual_sim = compute_cosine_similarity(
                query_vec, np.array(candidate.embedding, dtype=np.float32)
            )
        else:
            visual_sim = 0.0

        combined_score = round(
            weights["image"] * visual_sim
            + weights["geo"] * geo_score
            + weights["category"] * category_score
            + weights["time"] * time_score,
            3,
        )

        tier, recommendation = classify_match_outcome(combined_score)

        matches.append(
            {
                "candidate_incident_id": candidate.incident_id,
                "image_similarity": visual_sim,
                "distance_meters": distance_m,
                "category_match": category_match,
                "time_similarity": round(time_score, 3),
                "match_score": combined_score,
                "similarity_tier": tier,
                "recommendation": recommendation,
                "requires_human_review": True,
                "explanation": (
                    f"{tier.upper()} match ({round(combined_score * 100)}%): {distance_m}m away, "
                    f"{round(visual_sim * 100)}% visual similarity, "
                    f"{'same' if category_match else 'different'} category."
                ),
            }
        )

    matches.sort(key=lambda m: m["match_score"], reverse=True)
    return matches