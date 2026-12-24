# CivicLens Deployment & Recovery Guide

## 1. Deploy AI Engine (Render / Railway Docker)
- **Root Directory:** `ai-engine`
- **Build:** Uses `ai-engine/Dockerfile` (Python + OpenCV + Ultralytics)
- **Env Vars:**
  - `ENVIRONMENT=production`
  - `AI_PORT=8001`
  - `AI_INTERNAL_KEY=<shared_secret>`
  - `YOLO_WEIGHTS_PATH=weights/best.pt`
  - `STREETLIGHT_WEIGHTS_PATH=weights/streetlight_cls.pt`
  - `MODEL_CONFIDENCE_THRESHOLD=0.50`
  - `GEMINI_API_KEY=<google_ai_studio_key>`
  - `GEMINI_VISION_MODEL=gemini-3.5-flash-lite`
- **Verify:** `GET https://<ai-url>/health` → `{ "status": "ok" }`

## 2. Deploy Node.js Backend (Render / Railway)
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Env Vars:**
  - `NODE_ENV=production`
  - `PORT=5000`
  - `CLIENT_URL=https://<vercel-url>`
  - `MONGO_URI=<mongodb-atlas-uri>`
  - `JWT_ACCESS_SECRET=<strong_secret>`
  - `JWT_REFRESH_SECRET=<strong_secret>`
  - `AI_ENGINE_URL=https://<ai-url>`
  - `AI_INTERNAL_KEY=<same_shared_secret>`
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` *(optional; falls back to local `/uploads` if omitted)*
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` *(for password reset emails)*
- **Verify:** `GET https://<backend-url>/api/health` → `{ "status": "ok" }`

## 3. Deploy Frontend (Vercel)
- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Env Vars:**
  - `VITE_API_BASE_URL=https://<backend-url>/api`
  - `VITE_USE_MOCK_API=false`
- **Verify:** Open `https://<vercel-url>` and test `/`, `/login`, `/forgot-password`, `/citizen/overview`, and `/authority/overview`.

## 4. Backup & Recovery
- **MongoDB Atlas:** Enable automated daily snapshots in Atlas; restore via `mongorestore` or Atlas Point-in-Time Recovery.
- **Media Assets:** Cloudinary stores uploaded images/videos redundantly; when using local `/uploads` in development/single-node setups, back up `backend/uploads/`.
- **AI Failure Resilience:** If the AI engine is temporarily unreachable, reports are still saved with `aiAnalysis.status = "pending"` for later review.