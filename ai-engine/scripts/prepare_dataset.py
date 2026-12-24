import json
import random
from pathlib import Path


def prepare_splits(input_json: str, output_dir: str, seed: int = 42):
    raw = json.loads(Path(input_json).read_text(encoding="utf-8"))
    samples = raw.get("samples", raw) if isinstance(raw, dict) else raw

    cleaned = []
    for row in samples:
        if not row.get("approvedForTraining"):
            continue
        report = row.get("reportId") or {}
        image_url = report.get("imageUrl")
        label = row.get("correctedCategory") or row.get("predictedCategory")
        if not image_url or not label:
            continue
        cleaned.append(
            {
                "reportId": report.get("reportId"),
                "imageUrl": image_url,
                "label": label,
                "outcome": row.get("outcome"),
            }
        )

    random.Random(seed).shuffle(cleaned)
    n = len(cleaned)
    train_end = int(n * 0.70)
    val_end = train_end + int(n * 0.15)

    splits = {
        "train": cleaned[:train_end],
        "val": cleaned[train_end:val_end],
        "test": cleaned[val_end:],
    }

    out = Path(output_dir)
    out.mkdir(parents=True, exist_ok=True)
    for name, items in splits.items():
        (out / f"{name}.json").write_text(json.dumps(items, indent=2), encoding="utf-8")

    return {k: len(v) for k, v in splits.items()}


if __name__ == "__main__":
    print("Dataset split helper ready. Call prepare_splits('approved.json', 'data/splits').")