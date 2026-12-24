import base64
import io
import json
import os
import time
from typing import Any, Dict, List, Optional

import cv2
import httpx
import numpy as np
from PIL import Image

VALID_CLASSES = {
    "pothole",
    "road_crack",
    "garbage_overflow",
    "damaged_footpath",
    "drainage_issue",
    "water_leakage",
    "broken_streetlight",
}


def _get_gemini_key() -> str:
    key = os.getenv("GEMINI_API_KEY", "").strip()
    if (
        not key
        or key.startswith("your_")
        or key.startswith("replace_with")
        or "<" in key
    ):
        return ""
    return key


def _box_from_2d(box_2d: Any, w: int, h: int) -> Dict[str, int]:
    if isinstance(box_2d, list) and len(box_2d) == 4:
        ymin, xmin, ymax, xmax = [max(0, min(1000, int(v))) for v in box_2d]
        x1, y1 = int((xmin / 1000) * w), int((ymin / 1000) * h)
        x2, y2 = int((xmax / 1000) * w), int((ymax / 1000) * h)
        if x2 > x1 and y2 > y1:
            return {"x1": x1, "y1": y1, "x2": x2, "y2": y2}
    return {"x1": int(w * 0.06), "y1": int(h * 0.15), "x2": int(w * 0.94), "y2": int(h * 0.92)}


def _extract_contour_polygon(
    rgb_img: np.ndarray, box: Dict[str, int]
) -> Optional[List[List[int]]]:
    """Trace the real defect boundary inside a bounding box using OpenCV."""
    x1, y1, x2, y2 = box["x1"], box["y1"], box["x2"], box["y2"]
    roi = rgb_img[y1:y2, x1:x2]
    roi_h, roi_w = roi.shape[:2]
    if roi_w < 12 or roi_h < 12:
        return None

    gray = cv2.cvtColor(roi, cv2.COLOR_RGB2GRAY)
    clahe = cv2.createCLAHE(clipLimit=2.5, tileGridSize=(4, 4)).apply(gray)
    blur = cv2.GaussianBlur(clahe, (5, 5), 0)

    # Detect both darker craters/shadows and brighter water-filled puddles
    diff = cv2.absdiff(blur, int(np.median(blur)))
    _, thresh = cv2.threshold(diff, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    edges = cv2.Canny(blur, 40, 120)
    combined = cv2.bitwise_or(thresh, edges)

    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    closed = cv2.morphologyEx(combined, cv2.MORPH_CLOSE, kernel, iterations=2)

    contours, _ = cv2.findContours(closed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not contours:
        return None

    roi_area = float(roi_w * roi_h)
    candidates = [
        c for c in contours
        if 0.08 * roi_area <= cv2.contourArea(c) <= 0.95 * roi_area
    ]
    if not candidates:
        return None

    best = max(candidates, key=cv2.contourArea)
    epsilon = 0.018 * cv2.arcLength(best, True)
    approx = cv2.approxPolyDP(best, epsilon, True)
    if len(approx) < 3:
        return None

    return [[x1 + int(pt[0][0]), y1 + int(pt[0][1])] for pt in approx[:24]]


def analyze_with_gemini_vision(
    image: Image.Image, category_hint: Optional[str] = None
) -> Optional[Dict[str, Any]]:
    api_key = _get_gemini_key()
    if not api_key:
        return None

    model_name = os.getenv("GEMINI_VISION_MODEL", "gemini-3.5-flash-lite").strip()
    endpoint = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{model_name}:generateContent?key={api_key}"
    )

    resized = image.copy()
    resized.thumbnail((1024, 1024))
    buf = io.BytesIO()
    resized.save(buf, format="JPEG", quality=85)
    img_b64 = base64.b64encode(buf.getvalue()).decode("ascii")

    hint_text = (
        f" Citizen hint: '{category_hint}' (trust only what is visibly present)."
        if category_hint
        else ""
    )

    prompt = (
        "You are a municipal civic infrastructure inspector. "
        "Scan the ENTIRE image from foreground to background and locate EVERY visible civic defect "
        "as a separate detection (every pothole/water-filled hole, road crack, garbage pile, "
        "water leak, blocked drain, damaged footpath, or broken streetlight). "
        "Do NOT stop after 1 or 2 detections if more potholes or defects are visible on the road. "
        "For EACH defect, provide a tight bounding box box_2d: [ymin, xmin, ymax, xmax] (0-1000)."
        f"{hint_text} "
        "Respond strictly with JSON:\n"
        "{\n"
        '  "issue_found": true or false,\n'
        '  "detections": [\n'
        "    {\n"
        '      "class": "pothole | road_crack | garbage_overflow | damaged_footpath | drainage_issue | water_leakage | broken_streetlight",\n'
        '      "confidence": 0.0-1.0,\n'
        '      "box_2d": [ymin, xmin, ymax, xmax]\n'
        "    }\n"
        "  ],\n"
        '  "severity_score": 0-100,\n'
        '  "explanation": "One short plain-English sentence summarizing all visible damage."\n'
        "}"
    )

    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt},
                    {"inline_data": {"mime_type": "image/jpeg", "data": img_b64}},
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.1,
            "responseMimeType": "application/json",
        },
    }

    parsed = None
    try:
        with httpx.Client(timeout=18.0) as client:
            for attempt in range(2):
                res = client.post(endpoint, json=payload)
                if res.status_code == 200:
                    body = res.json()
                    raw_text = body["candidates"][0]["content"]["parts"][0]["text"]
                    parsed = json.loads(raw_text)
                    break
                if res.status_code in (429, 503) and attempt == 0:
                    time.sleep(0.7)
                    continue
                print(f"[Gemini Vision Error] {res.status_code}: {res.text[:250]}")
                return None
    except Exception as exc:
        print(f"[Gemini Vision Exception] {exc}")
        return None

    if not parsed or not parsed.get("issue_found"):
        return None

    w, h = image.size
    rgb_img = np.array(image.convert("RGB"))
    raw_items = parsed.get("detections") or []
    valid_detections: List[Dict[str, Any]] = []

    for item in raw_items[:20]:
        cls_name = str(item.get("class", "")).strip().lower()
        if cls_name not in VALID_CLASSES:
            continue
        conf = max(0.0, min(1.0, float(item.get("confidence", 0.8))))
        box = _box_from_2d(item.get("box_2d"), w, h)
        polygon = _extract_contour_polygon(rgb_img, box)
        valid_detections.append(
            {
                "class": cls_name,
                "confidence": round(conf, 4),
                "bounding_box": box,
                "polygon": polygon,
            }
        )

    if not valid_detections:
        return None

    sev_score = max(0.0, min(100.0, float(parsed.get("severity_score", 65))))

    return {
        "detections": valid_detections,
        "severity_score": round(sev_score, 1),
        "explanation": str(parsed.get("explanation", "")).strip()
        or f"Detected {len(valid_detections)} civic issue region(s) via Gemini Vision.",
    }