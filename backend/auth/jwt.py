"""
MediMind – JWT Token Management
-------------------------------
Access and refresh token creation/validation.
"""

import uuid
from datetime import datetime, timezone, timedelta
from typing import Optional, Dict, Any
from jose import jwt, JWTError
from pydantic import BaseModel

from config import settings


class TokenPayload(BaseModel):
    """Decoded JWT payload."""
    sub: str  # user_id
    email: str
    roles: list[str]
    exp: int
    iat: int
    type: str  # "access" or "refresh"


class Token(BaseModel):
    """Token response model."""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int  # seconds


def create_access_token(
    user_id: str,
    email: str,
    roles: list[str],
    expires_delta: Optional[timedelta] = None,
) -> str:
    """Create a short-lived access token."""
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode = {
        "sub": user_id,
        "email": email,
        "roles": roles,
        "exp": int(expire.timestamp()),
        "iat": int(datetime.now(timezone.utc).timestamp()),
        "type": "access",
    }
    return jwt.encode(to_encode, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def create_refresh_token(
    user_id: str,
    email: str,
    roles: list[str],
    expires_delta: Optional[timedelta] = None,
) -> str:
    """Create a long-lived refresh token."""
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)

    to_encode = {
        "sub": user_id,
        "email": email,
        "roles": roles,
        "exp": int(expire.timestamp()),
        "iat": int(datetime.now(timezone.utc).timestamp()),
        "jti": str(uuid.uuid4()),  # Unique JWT ID to prevent token reuse
        "type": "refresh",
    }
    return jwt.encode(to_encode, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def create_token_pair(
    user_id: str,
    email: str,
    roles: list[str],
) -> Token:
    """Create both access and refresh tokens."""
    access_token = create_access_token(user_id, email, roles)
    refresh_token = create_refresh_token(user_id, email, roles)

    return Token(
        access_token=access_token,
        refresh_token=refresh_token,
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


def decode_token(token: str) -> TokenPayload:
    """Decode and validate a JWT token."""
    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
        )
        return TokenPayload(**payload)
    except JWTError as e:
        raise ValueError(f"Invalid token: {str(e)}")


def decode_access_token(token: str) -> TokenPayload:
    """Decode and validate an access token."""
    payload = decode_token(token)
    if payload.type != "access":
        raise ValueError("Invalid token type: expected access token")
    return payload


def decode_refresh_token(token: str) -> TokenPayload:
    """Decode and validate a refresh token."""
    payload = decode_token(token)
    if payload.type != "refresh":
        raise ValueError("Invalid token type: expected refresh token")
    return payload