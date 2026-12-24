import os
from pathlib import Path
from dataclasses import dataclass

env_file = Path(__file__).resolve().parents[2] / ".env"
if env_file.exists():
    for line in env_file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, val = line.split("=", 1)
            os.environ.setdefault(key.strip(), val.strip())


@dataclass(frozen=True)
class Settings:
    app_name: str = "CivicLens AI Engine"
    version: str = "1.0.0"
    internal_key: str = os.getenv("AI_INTERNAL_KEY", "")
    yolo_weights_path: str = os.getenv("YOLO_WEIGHTS_PATH", "")
    streetlight_weights_path: str = os.getenv("STREETLIGHT_WEIGHTS_PATH", "")
    confidence_threshold: float = float(os.getenv("MODEL_CONFIDENCE_THRESHOLD", "0.25"))


settings = Settings()