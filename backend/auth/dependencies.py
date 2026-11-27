"""
MediMind – Auth Dependencies
-----------------------------
FastAPI dependencies for authentication and authorization.
"""

from typing import List, Optional
from uuid import UUID
from fastapi import Depends, Header, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from database.session import get_db
from auth.jwt import decode_access_token, TokenPayload
from auth.service import AuthService
from models.user import User
from core.exceptions import TokenInvalidError, TokenExpiredError, InsufficientPermissionsError


async def get_current_user(
    authorization: str = Header(None, alias="Authorization"),
    db: AsyncSession = Depends(get_db),
) -> User:
    """
    Get current authenticated user from access token.
    Raises 401 if token is missing, invalid, or expired.
    """
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"success": False, "error": "Authorization header missing", "code": "MISSING_TOKEN"},
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        scheme, token = authorization.split()
        if scheme.lower() != "bearer":
            raise ValueError("Invalid auth scheme")
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"success": False, "error": "Invalid authorization header format", "code": "INVALID_AUTH_HEADER"},
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        payload = decode_access_token(token)
    except ValueError as e:
        if "expired" in str(e).lower():
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail={"success": False, "error": "Token has expired", "code": "TOKEN_EXPIRED"},
                headers={"WWW-Authenticate": "Bearer"},
            )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"success": False, "error": "Invalid token", "code": "TOKEN_INVALID"},
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Get user from database
    auth_service = AuthService(db)
    user = await auth_service.get_current_user(UUID(payload.sub))

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"success": False, "error": "User not found", "code": "USER_NOT_FOUND"},
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"success": False, "error": "Account is deactivated", "code": "ACCOUNT_DEACTIVATED"},
        )

    return user


async def get_optional_user(
    authorization: str = Header(None, alias="Authorization"),
    db: AsyncSession = Depends(get_db),
) -> Optional[User]:
    """Get current user if token is valid, otherwise return None."""
    if not authorization:
        return None

    try:
        return await get_current_user(authorization, db)
    except HTTPException:
        return None


def require_roles(*required_roles: str):
    """
    Dependency factory to require specific roles.
    Usage: @router.get("/admin", dependencies=[Depends(require_roles("admin"))])
    """
    async def role_checker(user: User = Depends(get_current_user)) -> User:
        user_roles = user.role_names
        if not any(role in user_roles for role in required_roles):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail={"success": False, "error": f"Requires one of roles: {required_roles}", "code": "INSUFFICIENT_ROLE"},
            )
        return user
    return role_checker


def require_permissions(*required_permissions: str):
    """
    Dependency factory to require specific permissions.
    Usage: @router.get("/knowledge", dependencies=[Depends(require_permissions("read:knowledge"))])
    """
    async def permission_checker(user: User = Depends(get_current_user)) -> User:
        for perm in required_permissions:
            if not user.has_permission(perm):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail={"success": False, "error": f"Requires permission: {perm}", "code": "INSUFFICIENT_PERMISSION"},
                )
        return user
    return permission_checker


# Common role dependencies
require_patient = require_roles("patient", "student", "doctor", "admin")
require_student = require_roles("student", "doctor", "admin")
require_doctor = require_roles("doctor", "admin")
require_admin = require_roles("admin")