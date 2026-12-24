from typing import List, Dict, Any
import numpy as np
from PIL import Image


def assess_visual_severity(
    image: Image.Image, detections: List[Dict[str, Any]]
) -> Dict[str, Any]:
    width, height = image.size
    total_area = max(1, width * height)

    if not detections:
        return {
            "category": "low",
            "score": 15.0,
            "factors": {"box_coverage": 0.0, "max_confidence": 0.0, "detection_count": 0},
            "explanation": "No target civic defects detected in the uploaded image.",
            "note": "Visual assessment only; not a physical dimension or accident probability.",
        }

    box_areas = []
    confidences = []
    for det in detections:
        b = det["bounding_box"]
        area = max(0, (b["x2"] - b["x1"]) * (b["y2"] - b["y1"]))
        box_areas.append(area / total_area)
        confidences.append(det["confidence"])

    coverage_ratio = min(1.0, float(np.sum(box_areas)))
    max_conf = float(max(confidences))
    count_factor = min(1.0, len(detections) / 4.0)

    raw_score = (0.50 * coverage_ratio + 0.30 * max_conf + 0.20 * count_factor) * 100.0
    score = round(min(100.0, max(0.0, raw_score)), 1)

    if score >= 75:
        category = "critical"
    elif score >= 55:
        category = "high"
    elif score >= 30:
        category = "medium"
    else:
        category = "low"

    return {
        "category": category,
        "score": score,
        "factors": {
            "box_coverage_ratio": round(coverage_ratio, 3),
            "max_confidence": round(max_conf, 3),
            "detection_count": len(detections),
        },
        "explanation": (
            f"Visual severity rated '{category}' ({score}/100) from "
            f"{len(detections)} detection(s) covering {round(coverage_ratio * 100, 1)}% of the frame."
        ),
        "note": "Visual assessment only; not a physical dimension or accident probability.",
    }