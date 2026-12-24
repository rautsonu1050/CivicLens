import io
import time
from typing import Optional
from PIL import Image, ImageOps, UnidentifiedImageError
from fastapi import HTTPException
from app.models.detector import detector
from app.services.quality_service import assess_image_quality
from app.services.severity_service import assess_visual_severity
from app.services.vision_fallback import analyze_with_gemini_vision


def classify_uncertainty(confidence: float) -> str:
    if confidence >= 0.80:
        return "low"
    if confidence >= 0.55:
        return "medium"
    return "high"


def _severity_band(score: float) -> str:
    if score >= 80:
        return "critical"
    if score >= 60:
        return "high"
    if score >= 35:
        return "medium"
    return "low"


def run_detection(image_bytes: bytes, category_hint: Optional[str] = None) -> dict:
    start = time.perf_counter()

    try:
        image = ImageOps.exif_transpose(Image.open(io.BytesIO(image_bytes))).convert("RGB")
    except UnidentifiedImageError:
        raise HTTPException(status_code=400, detail="Invalid or corrupted image file.")

    quality = assess_image_quality(image)
    raw_detections = detector.predict(image)

    enriched = []
    categories = []
    for det in raw_detections:
        conf = det["confidence"]
        if conf < 0.45:
            continue
        cls_name = det["class"]
        if cls_name not in categories:
            categories.append(cls_name)
        enriched.append(
            {
                "class": cls_name,
                "confidence": conf,
                "uncertainty": classify_uncertainty(conf),
                "bounding_box": det["bounding_box"],
            }
        )

    should_check_streetlight = (category_hint or "").strip().lower() == "streetlight"
    streetlight_cls = (
        detector.classify_streetlight(image)
        if (should_check_streetlight and not enriched)
        else None
    )
    if (
        streetlight_cls
        and "not_working" in streetlight_cls["label"]
        and streetlight_cls["confidence"] >= 0.65
    ):
        categories.append("broken_streetlight")

    # Hybrid fallback: if local YOLO found nothing strong, ask Gemini Vision for polygon contours
    detector_source = "yolov8"
    gemini_result = None
    if not enriched and not streetlight_cls:
        gemini_result = analyze_with_gemini_vision(image, category_hint=category_hint)
        if gemini_result:
            detector_source = "hybrid-gemini-vision"
            for item in gemini_result["detections"]:
                g_cls = item["class"]
                g_conf = item["confidence"]
                if g_cls not in categories:
                    categories.append(g_cls)
                enriched.append(
                    {
                        "class": g_cls,
                        "confidence": g_conf,
                        "uncertainty": classify_uncertainty(g_conf),
                        "bounding_box": item["bounding_box"],
                        "polygon": item.get("polygon"),
                    }
                )
                if g_cls == "broken_streetlight" and not streetlight_cls:
                    streetlight_cls = {"label": "not_working", "confidence": g_conf}

    if gemini_result:
        sev_score = gemini_result["severity_score"]
        severity = {
            "category": _severity_band(sev_score),
            "score": sev_score,
            "factors": {"vision_ai": sev_score},
            "explanation": gemini_result["explanation"],
        }
    else:
        severity = assess_visual_severity(image, enriched)

    elapsed_ms = int((time.perf_counter() - start) * 1000)
    low_conf = any(d["confidence"] < 0.65 for d in enriched)
    requires_review = (
        (not detector.weights_loaded and not gemini_result)
        or (not quality["is_sufficient"])
        or low_conf
        or (len(enriched) == 0 and not streetlight_cls)
    )

    return {
        "success": True,
        "detections": enriched,
        "issue_categories": categories,
        "streetlight_classification": streetlight_cls,
        "requires_human_review": requires_review,
        "quality": quality,
        "severity": severity,
        "processing_time_ms": elapsed_ms,
        "model_info": {
            "model_version": "civiclens-cv-v2.2-hybrid",
            "detector_source": detector_source,
            "weights_loaded": detector.weights_loaded,
            "streetlight_weights_loaded": detector.cls_loaded,
            "weights_path": detector.weights_path or None,
        },
    }