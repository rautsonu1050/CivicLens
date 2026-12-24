import random
import shutil
import xml.etree.ElementTree as ET
from pathlib import Path

SOURCE_TRAIN = Path(
    r"D:\DataSetes for ai ode\21431547\RDD2022_released_through_CRDDC2022\RDD2022\India\India\train"
)
OUTPUT_DIR = Path(r"D:\Deventure\ai-engine\data\rdd2022_yolo")

# Map RDD2022 codes to clean CivicLens classes
CLASS_MAP = {
    "D40": 0,  # pothole
    "D00": 1,  # road_crack
    "D01": 1,
    "D10": 1,
    "D11": 1,
    "D20": 1,
}


def convert_xml_to_yolo(xml_path: Path):
    tree = ET.parse(xml_path)
    root = tree.getroot()
    size = root.find("size")
    w = float(size.find("width").text)
    h = float(size.find("height").text)

    lines = []
    for obj in root.findall("object"):
        name = obj.find("name").text.strip()
        if name not in CLASS_MAP:
            continue
        cls_id = CLASS_MAP[name]
        box = obj.find("bndbox")
        xmin = float(box.find("xmin").text)
        ymin = float(box.find("ymin").text)
        xmax = float(box.find("xmax").text)
        ymax = float(box.find("ymax").text)

        x_center = ((xmin + xmax) / 2.0) / w
        y_center = ((ymin + ymax) / 2.0) / h
        bw = (xmax - xmin) / w
        bh = (ymax - ymin) / h

        if bw > 0 and bh > 0:
            lines.append(f"{cls_id} {x_center:.6f} {y_center:.6f} {bw:.6f} {bh:.6f}")

    return lines


def main():
    images_dir = SOURCE_TRAIN / "images"
    xmls_dir = SOURCE_TRAIN / "annotations" / "xmls"

    pairs = []
    for xml_path in xmls_dir.glob("*.xml"):
        img_path = images_dir / f"{xml_path.stem}.jpg"
        if not img_path.exists():
            continue
        yolo_lines = convert_xml_to_yolo(xml_path)
        if yolo_lines:  # keep images with target road damage labels
            pairs.append((img_path, yolo_lines))

    random.Random(42).shuffle(pairs)
    n = len(pairs)
    train_end = int(n * 0.70)
    val_end = train_end + int(n * 0.15)

    splits = {
        "train": pairs[:train_end],
        "val": pairs[train_end:val_end],
        "test": pairs[val_end:],
    }

    for split_name, items in splits.items():
        (OUTPUT_DIR / split_name / "images").mkdir(parents=True, exist_ok=True)
        (OUTPUT_DIR / split_name / "labels").mkdir(parents=True, exist_ok=True)

        for img_path, yolo_lines in items:
            shutil.copy2(img_path, OUTPUT_DIR / split_name / "images" / img_path.name)
            (OUTPUT_DIR / split_name / "labels" / f"{img_path.stem}.txt").write_text(
                "\n".join(yolo_lines), encoding="utf-8"
            )

    (OUTPUT_DIR / "data.yaml").write_text(
        "path: /content/rdd2022_yolo\n"
        "train: train/images\n"
        "val: val/images\n"
        "test: test/images\n\n"
        "names:\n"
        "  0: pothole\n"
        "  1: road_crack\n",
        encoding="utf-8",
    )

    zip_path = shutil.make_archive(
        str(OUTPUT_DIR.parent / "rdd2022_yolo"), "zip", OUTPUT_DIR.parent, "rdd2022_yolo"
    )
    print(f"Done! Labeled images: {n} -> train={len(splits['train'])}, val={len(splits['val'])}, test={len(splits['test'])}")
    print(f"Upload this zip to Google Colab: {zip_path}")


if __name__ == "__main__":
    main()