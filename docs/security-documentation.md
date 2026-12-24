# CivicLens Security Architecture

## Authentication & Sessions
- Passwords hashed with `bcryptjs` (cost factor 12).
- Short-lived JWT access tokens (`15m`) + rotating refresh tokens (`7d`) stored as SHA-256 hashes in MongoDB.
- `HttpOnly`, `SameSite=Lax` cookies (`Secure` in production) plus `Authorization: Bearer` header support.
- `GET /api/auth/me` verifies active sessions on app hydration (`AuthContext`).
- Password recovery via `/api/auth/forgot-password` and `/api/auth/reset-password` using single-use SHA-256 hashed reset tokens delivered via `nodemailer`.

## Role-Based Access Control (RBAC) & Route Guards
- Public `/api/auth/register` strictly creates `citizen` accounts only.
- Frontend routes are protected by `ProtectedRoute` and `RoleBasedRoute` guards (`citizen` vs `authority`), redirecting unauthorized users cleanly to `/unauthorized` or `/login`.
- Backend `requireRole('authority')` protects incident status transitions, department assignments, official comments, `/api/analytics/*`, and `/api/ai-feedback/*`.
- Citizen report endpoints enforce `report.citizenId === req.user._id`.

## Transport & Input Hardening
- `helmet` security headers (configured with `crossOriginResourcePolicy: 'cross-origin'` for media previews) and strict `CLIENT_URL` CORS allowlist.
- `express-rate-limit` on `/api/*` with `trust proxy` enabled for reverse proxies.
- Zod schema validation on auth/report/incident payloads and Multer MIME/size validation for uploaded images and videos.
- Internal AI endpoints (`/api/v1/*`) protected by constant-time `x-internal-key` verification (`hmac.compare_digest`).
- Secrets (`.env`, API keys, JWT secrets) are excluded from Git via `.gitignore` and never exposed to the browser bundle.