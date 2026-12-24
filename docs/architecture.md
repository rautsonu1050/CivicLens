# CivicLens System Architecture

## Overview
CivicLens uses a 3-tier architecture separating the React UI (`frontend`), the Node.js/Express API & security gateway (`backend`), and the Python FastAPI computer-vision service (`ai-engine`).

```text
Browser (React 18 + Vite 6 + Tailwind v4)
   │  HTTPS / REST (JWT + HttpOnly cookies)
   │  - Live Camera Auto-Scanner & Multi-Angle Capture
   │  - Video Keyframe Extraction & Polygon Contour Overlay
   ▼
API Gateway (Node.js + Express, :5000)
   ├── MongoDB Atlas (Mongoose + 2dsphere geospatial indexes)
   ├── Media Storage (Cloudinary CDN or local /uploads fallback)
   ├── Email Service (Nodemailer SMTP for password reset)
   └── FastAPI AI Engine (:8001, x-internal-key header)
          ├── EXIF Normalization & Image Quality Check
          ├── Stage 1: Ultralytics YOLOv8 (best.pt + streetlight_cls.pt)
          ├── Stage 2: Gemini Vision Fallback (box_2d + severity + explanation)
          ├── Stage 3: OpenCV Contour Tracing (real defect polygon extraction)
          ├── Duplicate Similarity (Haversine radius + embedding cosine)
          └── Priority Scoring (0.35S + 0.20D + 0.20F + 0.15L + 0.10C)
```

## Key Design Decisions
- **Hybrid CV Pipeline (YOLO + Gemini Vision + OpenCV):** Local YOLOv8 runs first for fast road-damage bounding boxes. When YOLO finds no defects (or low confidence on diverse real-world scenes), Gemini Vision locates all visible civic issues (`box_2d`) and OpenCV extracts tight pixel contours (`polygon`) inside each region.
- **Report vs. Incident Separation:** Each citizen submission creates a `Report` (supporting multiple photos + live video); underlying civic problems are `Incident` records so multiple citizen reports can link to one incident.
- **Continuous Live Camera & Background Reporting:** Citizens can keep the camera stream open continuously—when defects are detected across angles, frames are captured and submitted in the background without interrupting the camera feed.
- **No Direct Browser-to-AI Access:** Only the Express backend communicates with FastAPI using `AI_INTERNAL_KEY`.
- **Resilient Reporting & Storage:** If the AI engine is temporarily unavailable, reports are saved with `aiAnalysis.status = "pending"`. If Cloudinary credentials are not set, uploads fall back to local `/uploads` storage automatically.