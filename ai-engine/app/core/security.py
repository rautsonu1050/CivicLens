import hmac
from fastapi import Header, HTTPException
from app.core.config import settings


def verify_internal_key(x_internal_key: str | None = Header(default=None)):
    expected = settings.internal_key
    if not expected:
        return  # Not enforced when AI_INTERNAL_KEY is unset in local dev

    if not x_internal_key or not hmac.compare_digest(x_internal_key, expected):
        raise HTTPException(status_code=401, detail="Unauthorized internal service request.")