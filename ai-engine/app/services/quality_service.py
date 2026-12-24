import cv2
import numpy as np
from PIL import Image


def assess_image_quality(image: Image.Image) -> dict:
    width, height = image.size
    warnings = []

    if width < 320 or height < 240:
        warnings.append("Image resolution is low; finer damage details may be missed.")

    rgb = np.asarray(image, dtype=np.uint8)
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)

    # Blur check (Laplacian variance)
    lap_var = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    if lap_var < 50.0:
        warnings.append("Image appears blurry; confidence may be reduced.")

    # Brightness check
    mean_brightness = float(gray.mean())
    if mean_brightness < 40.0:
        warnings.append("Image is underexposed (too dark).")
    elif mean_brightness > 225.0:
        warnings.append("Image is overexposed (too bright).")

    return {
        "is_sufficient": len(warnings) == 0,
        "resolution": {"width": width, "height": height},
        "sharpness_score": round(lap_var, 1),
        "brightness_score": round(mean_brightness, 1),
        "warnings": warnings,
    }