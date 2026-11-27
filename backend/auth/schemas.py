"""
MediMind – Auth Schemas
------------------------
Pydantic models for auth request/response.
"""

from typing import Optional
from pydantic import BaseModel, EmailStr, Field, ConfigDict


class RegisterRequest(BaseModel):
    """User registration request."""
    model_config = ConfigDict(json_schema_extra={
        "example": {
            "email": "user@example.com",
            "password": "securePassword123",
            "full_name": "John Doe"
        }
    })

    email: EmailStr = Field(..., description="User's email address")
    password: str = Field(..., min_length=8, max_length=128, description="Password (min 8 chars)")
    full_name: Optional[str] = Field(None, max_length=255, description="User's full name")


class LoginRequest(BaseModel):
    """User login request."""
    model_config = ConfigDict(json_schema_extra={
        "example": {
            "email": "user@example.com",
            "password": "securePassword123"
        }
    })

    email: EmailStr = Field(..., description="User's email address")
    password: str = Field(..., description="User's password")


class RefreshRequest(BaseModel):
    """Token refresh request."""
    model_config = ConfigDict(json_schema_extra={
        "example": {
            "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
        }
    })

    refresh_token: str = Field(..., description="Refresh token from login/register")


class TokenResponse(BaseModel):
    """Token response after login/register/refresh."""
    model_config = ConfigDict(json_schema_extra={
        "example": {
            "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            "token_type": "bearer",
            "expires_in": 900
        }
    })

    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int


class UserResponse(BaseModel):
    """User profile response."""
    model_config = ConfigDict(from_attributes=True, json_schema_extra={
        "example": {
            "id": "123e4567-e89b-12d3-a456-426614174000",
            "email": "user@example.com",
            "full_name": "John Doe",
            "is_active": True,
            "is_verified": False,
            "roles": ["patient"],
            "created_at": "2024-01-15T10:30:00Z"
        }
    })

    id: str
    email: str
    full_name: Optional[str] = None
    is_active: bool
    is_verified: bool
    roles: list[str]
    created_at: str


class MessageResponse(BaseModel):
    """Generic message response."""
    message: str


class ErrorResponse(BaseModel):
    """Error response."""
    success: bool = False
    error: str
    code: str