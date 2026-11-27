"""
MediMind – Core Exceptions
---------------------------
Custom exception classes for the application.
"""

from typing import Any, Dict, Optional
from fastapi import HTTPException, status


class AppException(HTTPException):
    """Base application exception."""

    def __init__(
        self,
        status_code: int,
        detail: str,
        code: str,
        headers: Optional[Dict[str, str]] = None,
    ):
        super().__init__(status_code=status_code, detail={"success": False, "error": detail, "code": code}, headers=headers)


class UserAlreadyExistsError(AppException):
    """Raised when user registration fails due to existing email."""

    def __init__(self, detail: str = "User with this email already exists"):
        super().__init__(status_code=status.HTTP_409_CONFLICT, detail=detail, code="USER_EXISTS")


class InvalidCredentialsError(AppException):
    """Raised when login credentials are invalid."""

    def __init__(self, detail: str = "Invalid email or password"):
        super().__init__(status_code=status.HTTP_401_UNAUTHORIZED, detail=detail, code="INVALID_CREDENTIALS", headers={"WWW-Authenticate": "Bearer"})


class AccountLockedError(AppException):
    """Raised when account is temporarily locked."""

    def __init__(self, detail: str = "Account temporarily locked"):
        super().__init__(status_code=status.HTTP_423_LOCKED, detail=detail, code="ACCOUNT_LOCKED")


class TokenInvalidError(AppException):
    """Raised when a token is invalid or malformed."""

    def __init__(self, detail: str = "Invalid token"):
        super().__init__(status_code=status.HTTP_401_UNAUTHORIZED, detail=detail, code="TOKEN_INVALID", headers={"WWW-Authenticate": "Bearer"})


class TokenExpiredError(AppException):
    """Raised when a token has expired."""

    def __init__(self, detail: str = "Token has expired"):
        super().__init__(status_code=status.HTTP_401_UNAUTHORIZED, detail=detail, code="TOKEN_EXPIRED", headers={"WWW-Authenticate": "Bearer"})


class InsufficientPermissionsError(AppException):
    """Raised when user lacks required permissions."""

    def __init__(self, detail: str = "Insufficient permissions"):
        super().__init__(status_code=status.HTTP_403_FORBIDDEN, detail=detail, code="INSUFFICIENT_PERMISSIONS")


class ResourceNotFoundError(AppException):
    """Raised when a requested resource is not found."""

    def __init__(self, detail: str = "Resource not found"):
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, detail=detail, code="NOT_FOUND")


class ValidationError(AppException):
    """Raised when request validation fails."""

    def __init__(self, detail: str = "Validation error"):
        super().__init__(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=detail, code="VALIDATION_ERROR")


class ExternalServiceError(AppException):
    """Raised when an external service (e.g., Groq) fails."""

    def __init__(self, detail: str = "External service error"):
        super().__init__(status_code=status.HTTP_502_BAD_GATEWAY, detail=detail, code="EXTERNAL_SERVICE_ERROR")