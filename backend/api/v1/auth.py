"""
MediMind – Auth Routes
-----------------------
Authentication endpoints: register, login, refresh, logout.
"""

from fastapi import APIRouter, Depends, Request, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from database.session import get_db
from auth.schemas import (
    RegisterRequest,
    LoginRequest,
    RefreshRequest,
    TokenResponse,
    UserResponse,
    MessageResponse,
)
from auth.service import AuthService
from auth.dependencies import get_current_user, get_optional_user
from models.user import User

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _get_client_info(request: Request) -> tuple[str, str]:
    """Extract user agent and IP from request."""
    user_agent = request.headers.get("User-Agent", "Unknown")
    # Handle proxy headers
    forwarded_for = request.headers.get("X-Forwarded-For")
    ip = forwarded_for.split(",")[0].strip() if forwarded_for else request.client.host
    return user_agent, ip


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    responses={
        409: {"description": "Email already registered"},
        422: {"description": "Validation error"},
    },
)
async def register(
    request: Request,
    response: Response,
    data: RegisterRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    """
    Register a new user account.
    Returns access and refresh tokens on success.
    """
    user_agent, ip = _get_client_info(request)
    auth_service = AuthService(db)
    tokens = await auth_service.register(data, user_agent, ip)

    # Set refresh token as HttpOnly cookie (optional, for web clients)
    response.set_cookie(
        key="refresh_token",
        value=tokens.refresh_token,
        httponly=True,
        secure=False,  # Set to True in production with HTTPS
        samesite="lax",
        max_age=7 * 24 * 60 * 60,  # 7 days
    )

    return tokens


@router.post(
    "/login",
    response_model=TokenResponse,
    responses={
        401: {"description": "Invalid credentials"},
        423: {"description": "Account locked"},
    },
)
async def login(
    request: Request,
    response: Response,
    data: LoginRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    """
    Authenticate user and return tokens.
    """
    user_agent, ip = _get_client_info(request)
    auth_service = AuthService(db)
    tokens = await auth_service.login(data, user_agent, ip)

    response.set_cookie(
        key="refresh_token",
        value=tokens.refresh_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=7 * 24 * 60 * 60,
    )

    return tokens


@router.post(
    "/refresh",
    response_model=TokenResponse,
    responses={
        401: {"description": "Invalid or expired refresh token"},
    },
)
async def refresh(
    request: Request,
    response: Response,
    data: RefreshRequest = None,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    """
    Refresh access token using refresh token.
    Can provide refresh token in body or as HttpOnly cookie.
    """
    user_agent, ip = _get_client_info(request)

    # Try to get refresh token from cookie if not in body
    refresh_token = data.refresh_token if data else None
    if not refresh_token:
        refresh_token = request.cookies.get("refresh_token")

    if not refresh_token:
        from fastapi import HTTPException
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"success": False, "error": "Refresh token required", "code": "MISSING_REFRESH_TOKEN"},
        )

    auth_service = AuthService(db)
    tokens = await auth_service.refresh_tokens(refresh_token, user_agent, ip)

    response.set_cookie(
        key="refresh_token",
        value=tokens.refresh_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=7 * 24 * 60 * 60,
    )

    return tokens


@router.post(
    "/logout",
    response_model=MessageResponse,
)
async def logout(
    request: Request,
    response: Response,
    data: RefreshRequest = None,
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    """
    Logout user by revoking refresh token.
    """
    # Try to get refresh token from cookie if not in body
    refresh_token = data.refresh_token if data else None
    if not refresh_token:
        refresh_token = request.cookies.get("refresh_token")

    if refresh_token:
        auth_service = AuthService(db)
        await auth_service.logout(refresh_token)

    # Clear cookie
    response.delete_cookie(key="refresh_token", httponly=True, samesite="lax")

    return MessageResponse(message="Successfully logged out")


@router.get(
    "/me",
    response_model=UserResponse,
)
async def get_me(
    current_user: User = Depends(get_current_user),
) -> UserResponse:
    """
    Get current user profile.
    """
    return UserResponse(
        id=str(current_user.id),
        email=current_user.email,
        full_name=current_user.full_name,
        is_active=current_user.is_active,
        is_verified=current_user.is_verified,
        roles=current_user.role_names,
        created_at=current_user.created_at.isoformat(),
    )