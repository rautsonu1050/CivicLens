# CivicLens API Documentation

CivicLens exposes two HTTP services:
- **Backend API Gateway (Node.js + Express):** `http://localhost:5000/api`
- **AI Engine (Python + FastAPI, internal only):** `http://localhost:8001`

---

## 1. Authentication & Response Conventions

- **Auth Methods:** `HttpOnly` cookies (`accessToken`, `refreshToken`) and/or `Authorization: Bearer <accessToken>` header.
- **Role Values:** `citizen`, `authority`.
- **Rate Limiting:** Applied to `/api/*` via `express-rate-limit` (higher threshold in development, stricter in production).
- **Media Storage:** Uploaded images/videos are stored in Cloudinary when configured, or automatically saved to `backend/uploads/` and served at `/uploads/<filename>`.

---

## 2. Backend Endpoints (`/api`)

### Health
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns backend health status (`200 OK`). |

### Auth (`/api/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Registers a new `citizen` account (`name`, `email`, `password`). |
| `POST` | `/api/auth/login` | Public | Authenticates user, sets `accessToken` & `refreshToken` cookies, returns user + token. |
| `POST` | `/api/auth/refresh-token` | Cookie | Rotates refresh token and issues a new short-lived access token. |
| `POST` | `/api/auth/logout` | Protected | Clears auth cookies and invalidates the current refresh token. |
| `GET` | `/api/auth/me` | Protected | Verifies the active session and returns the current user profile. |
| `POST` | `/api/auth/forgot-password` | Public | Generates a hashed reset token and sends a reset email via `nodemailer`. |
| `POST` | `/api/auth/reset-password` | Public | Validates reset token and updates the user's password. |

### Citizen Reports (`/api/reports`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/reports` | `citizen` | Creates a report (`multipart/form-data`: multiple images/video + `category`, `title`, `description`, `latitude`, `longitude`, `address`, optional `incidentId`). Runs AI analysis on the primary image. |
| `GET` | `/api/reports/my-reports` | `citizen` | Lists reports submitted by the authenticated citizen. |
| `GET` | `/api/reports/:id` | Protected | Returns details of a single report (enforces ownership for citizens). |
| `PATCH` | `/api/reports/:id` | `citizen` | Updates an editable citizen report. |
| `DELETE` | `/api/reports/:id` | `citizen` | Deletes a citizen's own report. |

### Incidents (`/api/incidents`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/incidents` | Protected | Lists incidents with filtering, search, sorting, and pagination. |
| `GET` | `/api/incidents/public-map` | Public | Returns sanitized public incident markers for the map. |
| `GET` | `/api/incidents/:id` | Protected | Returns full incident details, linked reports, and timeline comments. |
| `POST` | `/api/incidents/:id/confirm` | `citizen` | Upvotes/confirms an existing nearby incident. |
| `PATCH` | `/api/incidents/:id/status` | `authority` | Transitions incident status (`reported`, `under_review`, `in_progress`, `resolved`, `rejected`). |
| `PATCH` | `/api/incidents/:id/assign` | `authority` | Assigns an incident to a municipal department. |
| `POST` | `/api/incidents/:id/comments` | `authority` | Posts an official status update/comment on an incident. |

### AI Gateway (`/api/ai`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/ai/health` | Protected | Checks connectivity to the FastAPI AI Engine. |
| `POST` | `/api/ai/detect` | Protected | Proxies an uploaded image (`multipart/form-data`, field `image`, optional `category`) to FastAPI `/api/v1/detect`. |

### Analytics, Departments, Notifications & Assistant
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/analytics/public-stats` | Public | Aggregate public metrics for the landing page. |
| `GET` | `/api/analytics/overview` | `authority` | Authority KPIs, SLA metrics, and trend counts. |
| `GET` | `/api/analytics/categories` | `authority` | Incident distribution by civic category. |
| `GET` | `/api/analytics/severities` | `authority` | Incident distribution by severity level. |
| `GET` | `/api/analytics/hotspots` | `authority` | Geospatial hotspot clusters. |
| `GET` | `/api/departments` | Protected | Lists municipal departments. |
| `POST` | `/api/departments` | `authority` | Creates a new department. |
| `GET` | `/api/notifications` | Protected | Lists notifications for the current user. |
| `PATCH` | `/api/notifications/:id/read` | Protected | Marks a single notification as read. |
| `PATCH` | `/api/notifications/read-all` | Protected | Marks all user notifications as read. |
| `GET` | `/api/users/profile` | Protected | Fetches current user profile. |
| `PATCH` | `/api/users/profile` | Protected | Updates current user profile. |
| `POST` | `/api/assistant/chat` | Protected | CivicLens AI assistant endpoint for citizen/authority guidance. |
| `POST` | `/api/ai-feedback` | `authority` | Logs authority approval/correction on AI detections (`AIFeedback`). |
| `GET` | `/api/ai-feedback/approved-dataset` | `authority` | Exports approved feedback samples for model fine-tuning. |

---

## 3. AI Engine Endpoints (`http://localhost:8001`)

All `/api/v1/*` routes require the `x-internal-key` header matching `AI_INTERNAL_KEY` (when configured).

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Returns `{ "status": "ok" }` and model readiness. |
| `POST` | `/api/v1/detect` | Accepts `file` + optional `category_hint`. Runs EXIF correction, quality check, YOLOv8 (`best.pt` / `streetlight_cls.pt`), Gemini Vision fallback + OpenCV contour extraction, and severity scoring. |
| `POST` | `/api/v1/similarity/embed` | Generates a visual embedding vector for an uploaded image. |
| `POST` | `/api/v1/similarity/match` | Computes tiered duplicate match recommendations (Haversine distance + embedding cosine similarity). |
| `POST` | `/api/v1/similarity/priority` | Computes weighted priority score (`0.35S + 0.20D + 0.20F + 0.15L + 0.10C`) with human-readable reasons. |

### Sample `/api/v1/detect` Response
```json
{
  "model_version": "civiclens-cv-v2.2-hybrid",
  "inference_latency_ms": 940,
  "requires_human_review": false,
  "detections": [
    {
      "class": "pothole",
      "confidence": 0.94,
      "bounding_box": { "x1": 120, "y1": 310, "x2": 340, "y2": 460 },
      "polygon": [[142, 325], [298, 318], [332, 420], [180, 452]]
    }
  ],
  "quality": {
    "resolution": { "width": 720, "height": 1280 },
    "brightness": 118.4,
    "sharpness": 142.1,
    "warnings": []
  },
  "severity": {
    "score": 78.5,
    "level": "high",
    "explanation": "Detected multiple water-filled potholes along the roadway."
  }
}
```