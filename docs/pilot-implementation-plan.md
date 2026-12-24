# CivicLens Real-World Pilot Plan

## 1. Pilot Scope
- **Area:** 1 selected urban ward (~5–10 km²) for a 4-week controlled evaluation.
- **Participants:** Volunteer citizens and designated pilot reviewers/authority officers (no claimed government integration unless formally authorized).

## 2. Onboarding & Workflow
- **Citizens:** Register via `/register`, capture clear daylight photos, multi-angle live camera scans, or short road videos, and confirm existing nearby issues before submitting duplicates.
- **Reviewers / Authorities:** Use `/authority/priority-queue`, `/authority/map`, `/authority/incidents`, and `/authority/ai-detection` to triage incidents, verify duplicate suggestions, assign departments, and log AI feedback.

## 3. Measurable Pilot Metrics
- Total reports submitted (photo + video + live camera) and percentage analyzed automatically by the Hybrid AI Engine (`YOLOv8` + `Gemini Vision` + `OpenCV`).
- AI precision/recall and severity accuracy on reviewed `AIFeedback` samples (exported via `/api/ai-feedback/approved-dataset`).
- Duplicate suggestion accuracy (confirmed vs. rejected geospatial/visual matches).
- Average time to first authority review and average resolution turnaround.
- Citizen confirmation rate and post-closure satisfaction.

## 4. Risks & Mitigation
- **Low-light / blurry media:** `quality_service.py` detects low resolution, low brightness, and blur, automatically setting `requires_human_review = true`.
- **Unseen civic defect classes:** Hybrid Gemini Vision fallback + OpenCV contour tracing handles real-world scenes outside the local YOLO dataset (`best.pt`), while approved `AIFeedback` exports build a custom local dataset for future YOLO fine-tuning.
- **Network or AI downtime:** Reports persist in MongoDB with `aiAnalysis.status = "pending"` so no citizen submission is lost.