"""
MediMind – Auth Service
------------------------
Business logic for authentication operations.
"""

from datetime import datetime, timezone, timedelta
from typing import Optional
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from auth.security import hash_password, verify_password
from auth.jwt import create_token_pair, decode_refresh_token
from auth.schemas import RegisterRequest, LoginRequest, TokenResponse, UserResponse
from models.user import User, Role
from models.session import RefreshToken
from core.exceptions import (
    UserAlreadyExistsError,
    InvalidCredentialsError,
    AccountLockedError,
    TokenInvalidError,
    TokenExpiredError,
)


class AuthService:
    """Authentication service."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def register(self, data: RegisterRequest, user_agent: str = None, ip_address: str = None) -> TokenResponse:
        """Register a new user."""
        # Check if user exists
        existing = await self.db.execute(
            select(User).where(User.email == data.email)
        )
        if existing.scalar_one_or_none():
            raise UserAlreadyExistsError("Email already registered")

        # Get default role (patient)
        default_role = await self.db.execute(
            select(Role).where(Role.name == "patient")
        )
        role = default_role.scalar_one_or_none()
        if not role:
            # Create default roles if not exist
            role = await self._ensure_default_roles()

        # Create user
        user = User(
            email=data.email,
            hashed_password=hash_password(data.password),
            full_name=data.full_name,
            is_active=True,
            is_verified=False,  # Email verification would go here
        )
        user.roles.append(role)

        self.db.add(user)
        await self.db.flush()  # Get user.id

        # Create token pair
        tokens = create_token_pair(
            user_id=str(user.id),
            email=user.email,
            roles=[r.name for r in user.roles],
        )

        # Store refresh token (hash the JWT refresh token)
        refresh_token_hash = RefreshToken.hash_token(tokens.refresh_token)
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        stored_refresh_token = RefreshToken(
            user_id=user.id,
            token_hash=refresh_token_hash,
            expires_at=expires_at,
            user_agent=user_agent,
            ip_address=ip_address,
        )
        self.db.add(stored_refresh_token)

        await self.db.commit()
        return tokens

    async def login(
        self,
        data: LoginRequest,
        user_agent: str = None,
        ip_address: str = None,
    ) -> TokenResponse:
        """Authenticate user and return tokens."""
        # Get user with roles
        result = await self.db.execute(
            select(User)
            .options(selectinload(User.roles))
            .where(User.email == data.email)
        )
        user = result.scalar_one_or_none()

        if not user:
            raise InvalidCredentialsError("Invalid email or password")

        if not user.is_active:
            raise InvalidCredentialsError("Account is deactivated")

        # Check account lock
        if user.locked_until and user.locked_until > datetime.now(timezone.utc):
            raise AccountLockedError(f"Account locked until {user.locked_until}")

        # Verify password
        if not verify_password(data.password, user.hashed_password):
            # Increment failed attempts
            user.failed_login_attempts += 1
            if user.failed_login_attempts >= 5:
                user.locked_until = datetime.now(timezone.utc) + timedelta(minutes=15)
            await self.db.commit()
            raise InvalidCredentialsError("Invalid email or password")

        # Reset failed attempts on successful login
        user.failed_login_attempts = 0
        user.locked_until = None
        user.last_login_at = datetime.now(timezone.utc)

        # Create token pair
        tokens = create_token_pair(
            user_id=str(user.id),
            email=user.email,
            roles=[r.name for r in user.roles],
        )

        # Store refresh token (hash the JWT refresh token)
        refresh_token_hash = RefreshToken.hash_token(tokens.refresh_token)
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        stored_refresh_token = RefreshToken(
            user_id=user.id,
            token_hash=refresh_token_hash,
            expires_at=expires_at,
            user_agent=user_agent,
            ip_address=ip_address,
        )
        self.db.add(stored_refresh_token)

        await self.db.commit()
        return tokens

    async def refresh_tokens(self, refresh_token: str, user_agent: str = None, ip_address: str = None) -> TokenResponse:
        """Rotate refresh token and issue new access token."""
        # Decode refresh token
        try:
            payload = decode_refresh_token(refresh_token)
        except ValueError as e:
            raise TokenInvalidError(str(e))

        # Find token in database
        token_hash = RefreshToken.hash_token(refresh_token)
        result = await self.db.execute(
            select(RefreshToken)
            .options(selectinload(RefreshToken.user).selectinload(User.roles))
            .where(RefreshToken.token_hash == token_hash)
        )
        stored_token = result.scalar_one_or_none()

        if not stored_token:
            raise TokenInvalidError("Refresh token not found")

        if not stored_token.is_valid():
            raise TokenExpiredError("Refresh token has expired or been revoked")

        # Create new token pair
        tokens = create_token_pair(
            user_id=str(stored_token.user_id),
            email=stored_token.user.email,
            roles=[r.name for r in stored_token.user.roles],
        )

        # Rotate: revoke old token, create new one (hash the new JWT refresh token)
        new_refresh_token_hash = RefreshToken.hash_token(tokens.refresh_token)
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        new_stored_refresh_token = RefreshToken(
            user_id=stored_token.user_id,
            token_hash=new_refresh_token_hash,
            expires_at=expires_at,
            user_agent=user_agent,
            ip_address=ip_address,
        )
        stored_token.revoke(replaced_by_token_hash=new_refresh_token_hash)
        self.db.add(new_stored_refresh_token)

        await self.db.commit()
        return tokens

    async def logout(self, refresh_token: str) -> None:
        """Revoke a refresh token (logout)."""
        token_hash = RefreshToken.hash_token(refresh_token)
        result = await self.db.execute(
            select(RefreshToken).where(RefreshToken.token_hash == token_hash)
        )
        stored_token = result.scalar_one_or_none()

        if stored_token and stored_token.is_valid():
            stored_token.revoke()
            await self.db.commit()

    async def revoke_all_user_tokens(self, user_id: UUID) -> int:
        """Revoke all refresh tokens for a user."""
        result = await self.db.execute(
            select(RefreshToken).where(
                RefreshToken.user_id == user_id,
                RefreshToken.revoked_at.is_(None),
            )
        )
        tokens = result.scalars().all()

        count = 0
        for token in tokens:
            token.revoke()
            count += 1

        if count > 0:
            await self.db.commit()

        return count

    async def get_current_user(self, user_id: UUID) -> Optional[User]:
        """Get user by ID with roles."""
        result = await self.db.execute(
            select(User)
            .options(selectinload(User.roles))
            .where(User.id == user_id)
        )
        return result.scalar_one_or_none()

    async def _ensure_default_roles(self) -> Role:
        """Create default roles if they don't exist."""
        default_roles = [
            Role(
                name="patient",
                description="Regular patient user",
                permissions=["read:own_data", "write:own_data", "analyze:symptoms"],
                is_system=True,
            ),
            Role(
                name="student",
                description="Medical student",
                permissions=["read:own_data", "write:own_data", "analyze:symptoms", "read:knowledge"],
                is_system=True,
            ),
            Role(
                name="doctor",
                description="Healthcare professional",
                permissions=["read:own_data", "write:own_data", "analyze:symptoms", "read:knowledge", "write:knowledge"],
                is_system=True,
            ),
            Role(
                name="admin",
                description="System administrator",
                permissions=["*"],
                is_system=True,
            ),
        ]

        created_roles = []
        for role_data in default_roles:
            existing = await self.db.execute(select(Role).where(Role.name == role_data.name))
            role = existing.scalar_one_or_none()
            if not role:
                role = role_data
                self.db.add(role)
            created_roles.append(role)

        await self.db.flush()
        return next(r for r in created_roles if r.name == "patient")