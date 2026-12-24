# CivicLens — Civic Intelligence & Issue Resolution Platform

> **See the Problem. Report the Change.**

CivicLens is a full-stack civic issue reporting and municipal dispatch platform connecting **Citizens**, **Authority Officers**, and a **Hybrid Computer Vision AI Engine** to detect, prioritize, and resolve public infrastructure problems faster.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, Tailwind CSS v4, Framer Motion, Recharts, Leaflet (OpenStreetMap) |
| **Backend** | Node.js, Express, MongoDB Atlas (Mongoose + `2dsphere` geospatial indexes), JWT (`HttpOnly` cookies), Multer, Zod, Nodemailer |
| **AI Engine** | Python 3.10+, FastAPI, Uvicorn, Ultralytics YOLOv8, OpenCV, Pillow, Gemini Vision (`gemini-3.5-flash-lite`) |

---

## Key Features

### Citizen Portal
- **Multi-Step Issue Reporting:** Upload up to 5 photos or a video (automatic keyframe extraction), auto-detect GPS coordinates with English reverse-geocoding (Leaflet + OpenStreetMap), and preview AI polygon contour detection before submitting.
- **Continuous Live AI Camera Scanner:** Keep the live camera open while scanning roads or surroundings—detected problems are automatically captured across multiple angles and reported in the background without stopping the camera feed.
- **Live Progress Tracking:** View submitted reports, full status timelines, official officer comments, and delete unreviewed (`submitted`) reports.
- **Nearby Issues Map & Community Votes:** Explore live neighborhood issues on an interactive map and confirm existing reports to boost priority.
- **Notifications, Profile & AI Assistant:** Real-time status alerts, editable profile, password reset via email, and CivicLens AI guidance.

### Authority Officer Console
- **Operations Overview:** Live KPIs, resolution rate ring, category workload charts, severity mix, and urgent incident feed.
- **1-Click Incident Management:** Status tabs (`New`, `Under Review`, `Assigned`, `In Progress`, `Resolved`), inline photo/video thumbnails, inline team assignment, 1-click workflow actions, and CSV export.
- **Incident Detail Dossier:** 5-step lifecycle bar, click-to-zoom evidence viewer, AI vision assessment card, embedded GPS map + Google Maps link, sticky dispatch panel, and `Save & Next Incident` navigation.
- **AI Detection Lab & Analytics:** Test real-world images with live OpenCV-traced polygon contours, confidence scores, model telemetry, priority queue ranking, hotspot cluster maps, and department analytics.

### Hybrid AI Vision Engine (YOLOv8 + Gemini Vision + OpenCV)
- **Stage 1 — Local YOLOv8:** Fast road-damage & streetlight classification (`weights/best.pt` & `weights/streetlight_cls.pt`).
- **Stage 2 — Gemini Vision Fallback:** Automatically handles diverse real-world civic scenes (water-logged potholes, garbage piles, leaking pipes, blocked drains, damaged footpaths, broken streetlights) with `box_2d` localization, severity scoring (`0–100`), and plain-English explanations.
- **Stage 3 — OpenCV Contour Tracing:** Extracts tight pixel polygons around each detected defect inside `box_2d` for accurate visual overlays.
- **Quality, Similarity & Priority:** EXIF orientation correction, blur/brightness/resolution validation, duplicate matching (Haversine + embedding cosine similarity), and weighted priority scoring (`0.35S + 0.20D + 0.20F + 0.15L + 0.10C`).

---

## Project Structure

```text
CivicLens/
├── frontend/          # React 18, Vite 6, Tailwind CSS v4, Framer Motion, Recharts, Leaflet
├── backend/           # Node.js, Express, MongoDB Atlas, JWT, Multer, Nodemailer
├── ai-engine/         # Python, FastAPI, Uvicorn, Ultralytics YOLOv8, OpenCV, Gemini Vision
└── docs/              # API, Architecture, Security, Deployment, Demo & Pilot docs
```

---

## Prerequisites

- **Node.js** `v18+` (tested on `v24+`) and **npm**
- **Python** `3.10+`
- **MongoDB Atlas** cluster (or local MongoDB URI)
- **Google AI Studio API Key** (`GEMINI_API_KEY`) for Hybrid Vision fallback
- *(Optional)* **Cloudinary** account for cloud image/video hosting (automatically falls back to local `backend/uploads/` if omitted)
- *(Optional)* **Gmail App Password** for password reset emails (falls back to dev token link in `NODE_ENV=development`)

---

## Local Setup Guide (Step-by-Step)

### 1. Clone the Repository
```powershell
git clone https://github.com/rautsonu1050/CivicLens.git
cd CivicLens
```

### 2. Configure Environment Variables

#### Backend (`backend/.env`)
Create `backend/.env` based on `backend/.env.example`:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# MongoDB Atlas
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/civiclens?retryWrites=true&w=majority

# JWT Secrets (generate 64-char hex strings)
JWT_ACCESS_SECRET=replace_with_strong_random_secret
JWT_REFRESH_SECRET=replace_with_strong_refresh_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Cloudinary (leave placeholders for automatic local /uploads disk fallback)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Python AI Engine
AI_ENGINE_URL=http://127.0.0.1:8001
AI_INTERNAL_KEY=

# Optional Email (Gmail 16-char App Password)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_16_char_app_password
SMTP_FROM="CivicLens <your_gmail@gmail.com>"
```

#### Frontend (`frontend/.env`)
Create `frontend/.env` based on `frontend/.env.example`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_USE_MOCK_API=false
```

#### AI Engine (`ai-engine/.env`)
Create `ai-engine/.env` based on `ai-engine/.env.example`:
```env
ENVIRONMENT=development
AI_PORT=8001
AI_INTERNAL_KEY=
YOLO_WEIGHTS_PATH=weights/best.pt
STREETLIGHT_WEIGHTS_PATH=weights/streetlight_cls.pt
MODEL_CONFIDENCE_THRESHOLD=0.50
GEMINI_API_KEY=your_google_ai_studio_key
GEMINI_VISION_MODEL=gemini-3.5-flash-lite
```

---

### 3. Install Dependencies

#### Backend
```powershell
cd backend
npm install
```

#### Frontend
```powershell
cd frontend
npm install
```

#### AI Engine (Python Virtual Environment)
```powershell
cd ai-engine
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

---

### 4. Seed Demo Accounts
Populate the default Citizen and Authority Officer accounts in MongoDB:
```powershell
cd backend
node src/seed.js
```

| Role | Email | Password |
| :--- | :--- | :--- |
| **Citizen** | `citizen@civiclens.com` | `Citizen@123` |
| **Authority Officer** | `authority@civiclens.com` | `Authority@123` |

---

### 5. Run All 3 Services Locally (3 Terminals)

1. **Terminal 1 — AI Engine (`http://localhost:8001`)**
   ```powershell
   cd ai-engine
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
   ```
   Health check: `http://localhost:8001/health`

2. **Terminal 2 — Backend API (`http://localhost:5000`)**
   ```powershell
   cd backend
   npm run dev
   ```
   Health check: `http://localhost:5000/api/health`

3. **Terminal 3 — Frontend App (`http://localhost:5173`)**
   ```powershell
   cd frontend
   npm run dev -- --host
   ```
   Open **`http://localhost:5173`** in your browser.

---

## Running Tests & Production Build

- **Frontend Build:**
  ```powershell
  cd frontend
  npm run build
  ```
- **Frontend Unit & Component Tests:**
  ```powershell
  cd frontend
  npm run test:run
  ```
- **Frontend E2E Tests (Playwright):**
  ```powershell
  cd frontend
  npm run test:e2e
  ```
- **Backend API Tests:**
  ```powershell
  cd backend
  npm test
  ```
- **AI Engine Tests:**
  ```powershell
  cd ai-engine
  .\.venv\Scripts\python.exe -m pytest -v
  ```

---

## Documentation

- [API Documentation](docs/API_DOCUMENTATION.md)
- [System Architecture](docs/architecture.md)
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)
- [Security Documentation](docs/security-documentation.md)
- [Demo Script](docs/demo-script.md)
- [Pilot Implementation Plan](docs/pilot-implementation-plan.md)