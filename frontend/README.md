# CivicLens REST API Documentation

Base URL: `http://localhost:5000/api`

All responses follow:
```json
{ "success": true, "statusCode": 200, "data": {}, "message": "..." }
```

## Health
- `GET /health` — Public. Returns backend status.

## Authentication (`/auth`)
- `POST /auth/register` — Public (creates `citizen` only). Body: `{ name, email, password, phone? }`
- `POST /auth/login` — Public. Body: `{ email, password }`. Sets HttpOnly cookies + returns `{ user, token }`.
- `POST /auth/refresh-token` — Public (uses refresh cookie or body).
- `POST /auth/logout` — Auth required. Revokes refresh token.
- `GET /auth/me` — Auth required. Returns current user.
- `POST /auth/forgot-password` — Public. Body: `{ email }`
- `POST /auth/reset-password` — Public. Body: `{ token, password }`

## Reports (`/reports`)
- `POST /reports` — `citizen`. Multipart form-data (`image` + `category`, `description`, `location`, `latitude`, `longitude`, `notes?`).
- `GET /reports/my-reports` — `citizen`. Query: `page`, `limit`, `category`, `status`, `search`, `sort`.
- `GET /reports/:id` — Owner `citizen` or `authority`.
- `PATCH /reports/:id` — Owner `citizen` (while `submitted`).
- `DELETE /reports/:id` — Owner `citizen` (while `submitted`).

## Incidents (`/incidents`)
- `GET /incidents` — Auth required. Query: `page`, `limit`, `category`, `severity`, `status`, `search`, `sortBy`.
- `GET /incidents/:id` — Auth required.
- `POST /incidents/:id/confirm` — `citizen`. One confirmation per citizen.
- `PATCH /incidents/:id/status` — `authority`. Body: `{ status, note? }`.
- `PATCH /incidents/:id/assign` — `authority`. Body: `{ departmentId, note? }`.
- `POST /incidents/:id/comments` — `authority`. Body: `{ text }`.

## AI Proxy (`/ai`)
- `GET /ai/health` — Auth required. Checks FastAPI AI engine (`http://localhost:8001/health`).
- `POST /ai/detect` — Auth required. Multipart `image`. Proxies to FastAPI `/api/v1/detect`.

## Analytics (`/analytics`) — `authority` only
- `GET /analytics/overview`
- `GET /analytics/categories`
- `GET /analytics/severities`

## Notifications & Profile
- `GET /notifications` — Auth required.
- `PATCH /notifications/read-all` — Auth required.
- `PATCH /notifications/:id/read` — Auth required.
- `GET /users/profile` — Auth required.
- `PATCH /users/profile` — Auth required. Body: `{ name?, phone? }`.