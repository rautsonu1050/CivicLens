import io
from PIL import Image
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def make_test_png() -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (128, 128), color=(80, 120, 100)).save(buf, format="PNG")
    return buf.getvalue()


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["status"] == "ok"


def test_detect_valid_image():
    res = client.post(
        "/api/v1/detect",
        files={"file": ("sample.png", make_test_png(), "image/png")},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert "detections" in data
    assert "severity" in data


def test_detect_rejects_invalid_image():
    res = client.post(
        "/api/v1/detect",
        files={"file": ("bad.png", b"not-an-image", "image/png")},
    )
    assert res.status_code == 400


def test_priority_scoring():
    res = client.post(
        "/api/v1/similarity/priority",
        json={
            "severity": 85,
            "damage_extent": 80,
            "report_frequency": 70,
            "location_importance": 90,
            "citizen_confirmations": 60,
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert 0 <= data["priority_score"] <= 100
    assert data["priority_category"] in {"critical", "high", "medium", "low"}