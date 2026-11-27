"""
MediMind – Model Tests
-----------------------
Tests for database models.
"""

import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from models.user import User, Role
from models.session import RefreshToken
from models.conversation import Conversation, Message
from auth.security import hash_password


class TestUserModel:
    """Tests for User model."""

    @pytest.mark.asyncio
    async def test_create_user(self, db_session: AsyncSession):
        """Test creating a user with role."""
        role = Role(
            name="patient",
            description="Test patient",
            permissions=["read:own_data"],
            is_system=True,
        )
        db_session.add(role)
        await db_session.flush()

        user = User(
            email="modeltest@example.com",
            hashed_password=hash_password("password123"),
            full_name="Model Test User",
        )
        user.roles.append(role)
        db_session.add(user)
        await db_session.commit()
        await db_session.refresh(user)

        assert user.id is not None
        assert user.email == "modeltest@example.com"
        assert user.full_name == "Model Test User"
        assert user.is_active is True
        assert user.is_verified is False
        assert len(user.roles) == 1
        assert user.roles[0].name == "patient"

    @pytest.mark.asyncio
    async def test_user_role_helpers(self, db_session: AsyncSession):
        """Test user role helper methods."""
        patient_role = Role(name="patient", permissions=["read:own_data"], is_system=True)
        doctor_role = Role(name="doctor", permissions=["read:knowledge"], is_system=True)
        db_session.add_all([patient_role, doctor_role])
        await db_session.flush()

        user = User(email="helpert@example.com", hashed_password=hash_password("pass"))
        user.roles.extend([patient_role, doctor_role])
        db_session.add(user)
        await db_session.commit()
        await db_session.refresh(user)

        assert user.has_role("patient") is True
        assert user.has_role("doctor") is True
        assert user.has_role("admin") is False
        assert user.has_permission("read:own_data") is True
        assert user.has_permission("read:knowledge") is True
        assert user.has_permission("write:knowledge") is False
        assert set(user.role_names) == {"patient", "doctor"}


class TestRoleModel:
    """Tests for Role model."""

    @pytest.mark.asyncio
    async def test_create_role(self, db_session: AsyncSession):
        """Test creating a role."""
        role = Role(
            name="custom_role",
            description="Custom test role",
            permissions=["custom:permission"],
        )
        db_session.add(role)
        await db_session.commit()
        await db_session.refresh(role)

        assert role.id is not None
        assert role.name == "custom_role"
        assert role.permissions == ["custom:permission"]
        assert role.is_system is False


class TestRefreshTokenModel:
    """Tests for RefreshToken model."""

    @pytest.mark.asyncio
    async def test_create_and_verify_token(self, db_session: AsyncSession):
        """Test token creation and verification."""
        user = User(email="tokentest@example.com", hashed_password=hash_password("pass"))
        db_session.add(user)
        await db_session.flush()

        token, raw_token = RefreshToken.create(
            user_id=user.id,
            expires_delta=__import__("datetime").timedelta(days=7),
            user_agent="Test Agent",
            ip_address="127.0.0.1",
        )
        db_session.add(token)
        await db_session.commit()

        # Verify token works
        assert token.verify_token(raw_token) is True
        assert token.verify_token("wrong_token") is False
        assert token.is_valid() is True

    @pytest.mark.asyncio
    async def test_token_revocation(self, db_session: AsyncSession):
        """Test token revocation."""
        user = User(email="revoketest@example.com", hashed_password=hash_password("pass"))
        db_session.add(user)
        await db_session.flush()

        token, raw_token = RefreshToken.create(
            user_id=user.id,
            expires_delta=__import__("datetime").timedelta(days=7),
        )
        db_session.add(token)
        await db_session.commit()

        assert token.is_valid() is True
        token.revoke()
        await db_session.commit()

        assert token.is_valid() is False
        assert token.revoked_at is not None


class TestConversationModel:
    """Tests for Conversation and Message models."""

    @pytest.mark.asyncio
    async def test_create_conversation_with_messages(self, db_session: AsyncSession):
        """Test creating conversation with messages."""
        user = User(email="convtest@example.com", hashed_password=hash_password("pass"))
        db_session.add(user)
        await db_session.flush()

        conversation = Conversation(
            user_id=user.id,
            title="Test Conversation",
            department="cardiology",
        )
        db_session.add(conversation)
        await db_session.flush()

        message1 = Message(
            conversation_id=conversation.id,
            role="user",
            content="I have chest pain",
        )
        message2 = Message(
            conversation_id=conversation.id,
            role="assistant",
            content="Please seek immediate medical attention...",
        )
        db_session.add_all([message1, message2])
        await db_session.commit()

        # Reload with relationships
        result = await db_session.execute(
            select(Conversation)
            .where(Conversation.id == conversation.id)
            .options(__import__("sqlalchemy.orm").orm.selectinload(Conversation.messages))
        )
        loaded = result.scalar_one()

        assert loaded.title == "Test Conversation"
        assert loaded.department == "cardiology"
        assert len(loaded.messages) == 2
        assert loaded.messages[0].role == "user"
        assert loaded.messages[1].role == "assistant"