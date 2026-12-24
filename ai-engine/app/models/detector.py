import os
from typing import List, Dict, Any, Optional
from PIL import Image
from app.core.config import settings


class CivicDetector:
    def __init__(self):
        self.model = None
        self.cls_model = None
        self.weights_path = settings.yolo_weights_path
        self.cls_weights_path = settings.streetlight_weights_path
        self.weights_loaded = False
        self.cls_loaded = False

        if self.weights_path and os.path.exists(self.weights_path):
            from ultralytics import YOLO

            self.model = YOLO(self.weights_path)
            self.weights_loaded = True

        if self.cls_weights_path and os.path.exists(self.cls_weights_path):
            from ultralytics import YOLO

            self.cls_model = YOLO(self.cls_weights_path)
            self.cls_loaded = True

    def predict(self, image: Image.Image) -> List[Dict[str, Any]]:
        if not self.weights_loaded or self.model is None:
            return []

        results = self.model.predict(
            image, conf=settings.confidence_threshold, verbose=False
        )
        detections: List[Dict[str, Any]] = []

        for result in results:
            names = result.names
            for box in result.boxes:
                x1, y1, x2, y2 = [int(v) for v in box.xyxy[0].tolist()]
                cls_id = int(box.cls[0].item())
                conf = round(float(box.conf[0].item()), 4)
                detections.append(
                    {
                        "class": str(names.get(cls_id, "unknown")),
                        "confidence": conf,
                        "bounding_box": {"x1": x1, "y1": y1, "x2": x2, "y2": y2},
                    }
                )

        return detections

    def classify_streetlight(self, image: Image.Image) -> Optional[Dict[str, Any]]:
        if not self.cls_loaded or self.cls_model is None:
            return None

        results = self.cls_model.predict(image, verbose=False)
        if not results or results[0].probs is None:
            return None

        probs = results[0].probs
        top_idx = int(probs.top1)
        label = str(results[0].names.get(top_idx, "unknown"))
        conf = round(float(probs.top1conf.item()), 4)
        return {"label": label, "confidence": conf}


detector = CivicDetector()