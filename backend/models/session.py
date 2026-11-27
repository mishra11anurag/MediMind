"""
MediMind – Session Models
--------------------------
Refresh token model for JWT token rotation.
"""

import uuid
import hashlib
import secrets
from datetime import datetime, timezone, timedelta
from typing import Optional
from sqlalchemy import String, DateTime, ForeignKey, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID as PG_UUID

from models.base import Base
from models.mixins import TimestampMixin


class RefreshToken(Base, TimestampMixin):
    """Refresh token with rotation support."""

    __tablename__ = "refresh_tokens"
    __table_args__ = (
        Index("ix_refresh_tokens_user_id_revoked", "user_id", "revoked_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        nullable=False,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    token_hash: Mapped[str] = mapped_column(String(64), nullable=False, unique=True, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    revoked_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    replaced_by_token_hash: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    user_agent: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    ip_address: Mapped[Optional[str]] = mapped_column(String(45), nullable=True)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="refresh_tokens", lazy="selectin")

    def __repr__(self) -> str:
        return f"<RefreshToken(user_id={self.user_id}, revoked={self.revoked_at is not None})>"

    @staticmethod
    def hash_token(token: str) -> str:
        """Hash a token using SHA-256."""
        return hashlib.sha256(token.encode()).hexdigest()

    @staticmethod
    def generate_token() -> str:
        """Generate a secure random token."""
        return secrets.token_urlsafe(32)

    @classmethod
    def create(cls, user_id: uuid.UUID, expires_delta: timedelta, user_agent: str = None, ip_address: str = None) -> tuple["RefreshToken", str]:
        """
        Create a new refresh token.
        Returns (RefreshToken instance, raw_token).
        """
        raw_token = cls.generate_token()
        token_hash = cls.hash_token(raw_token)
        expires_at = datetime.now(timezone.utc) + expires_delta

        token = cls(
            user_id=user_id,
            token_hash=token_hash,
            expires_at=expires_at,
            user_agent=user_agent,
            ip_address=ip_address,
        )
        return token, raw_token

    def verify_token(self, token: str) -> bool:
        """Verify a raw token against the stored hash."""
        return self.token_hash == self.hash_token(token)

    def is_valid(self) -> bool:
        """Check if token is valid (not revoked, not expired)."""
        if self.revoked_at is not None:
            return False
        # Handle both offset-naive and offset-aware datetimes (SQLite may store as naive)
        expires_at = self.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if datetime.now(timezone.utc) > expires_at:
            return False
        return True

    def revoke(self, replaced_by_token_hash: str = None) -> None:
        """Revoke this token."""
        self.revoked_at = datetime.now(timezone.utc)
        if replaced_by_token_hash:
            self.replaced_by_token_hash = replaced_by_token_hash