from types import SimpleNamespace
from PIL import Image
from app.services.quality_service import assess_image_quality
from app.services.similarity_service import find_potential_duplicates
from app.services.priority_service import calculate_priority
from app.schemas.similarity_schema import PriorityRequest


def test_quality_warns_on_low_res_and_dark_image():
    dark_small = Image.new("RGB", (160, 120), color=(5, 5, 5))
    q = assess_image_quality(dark_small)
    assert q["is_sufficient"] is False
    assert len(q["warnings"]) >= 2


def test_duplicate_matching_returns_tiered_recommendation():
    payload = SimpleNamespace(
        category="pothole",
        latitude=28.6139,
        longitude=77.2090,
        embedding=[1.0, 0.0, 0.0],
        radius_meters=250.0,
        max_time_hours=168.0,
        candidates=[
            SimpleNamespace(
                incident_id="INC-1",
                category="pothole",
                latitude=28.6139,
                longitude=77.2090,
                status="submitted",
                hours_since_reported=2.0,
                embedding=[1.0, 0.0, 0.0],
            )
        ],
    )
    matches = find_potential_duplicates(payload)
    assert len(matches) == 1
    assert matches[0]["similarity_tier"] == "high"
    assert matches[0]["recommendation"] == "recommend_link"
    assert matches[0]["requires_human_review"] is True


def test_priority_includes_reasons_and_timestamp():
    req = PriorityRequest(
        severity=85,
        damage_extent=80,
        report_frequency=70,
        location_importance=85,
        citizen_confirmations=60,
        unresolved_hours=48,
        accessibility_impact=75,
    )
    res = calculate_priority(req)
    assert 0 <= res["priority_score"] <= 100
    assert len(res["reasons"]) >= 1
    assert "last_score_update" in res