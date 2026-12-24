import io
import numpy as np
from PIL import Image
from sklearn.metrics.pairwise import cosine_similarity


def compute_image_embedding(image_bytes: bytes) -> np.ndarray:
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB").resize((64, 64))
    arr = np.asarray(image, dtype=np.float32) / 255.0

    # 3x16-bin color histogram + downsampled 8x8 grayscale spatial signature
    hist_features = []
    for channel in range(3):
        hist, _ = np.histogram(arr[:, :, channel], bins=16, range=(0.0, 1.0))
        hist_features.append(hist.astype(np.float32))

    gray = np.asarray(image.convert("L").resize((8, 8)), dtype=np.float32).flatten() / 255.0
    vec = np.concatenate([*hist_features, gray])
    norm = np.linalg.norm(vec)
    return vec / norm if norm > 0 else vec


def compute_cosine_similarity(vec_a: np.ndarray, vec_b: np.ndarray) -> float:
    sim = cosine_similarity(vec_a.reshape(1, -1), vec_b.reshape(1, -1))[0][0]
    return round(float(max(0.0, min(1.0, sim))), 4)