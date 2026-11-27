"""
MediMind – Test Configuration
------------------------------
Pytest fixtures for testing.
"""

import os
import sys

# Set test environment variables BEFORE importing app
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///:memory:"
os.environ["JWT_SECRET_KEY"] = "test-secret-key-for-testing-only"
os.environ["GROQ_API_KEY"] = "test-groq-key"
os.environ["DEBUG"] = "true"
os.environ["ENVIRONMENT"] = "test"

import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.pool import StaticPool

from main import app
from database.session import get_db
from models.base import Base
from models.user import User, Role
from models.session import RefreshToken
from auth.security import hash_password
from auth.jwt import create_token_pair


# Use SQLite in-memory for tests
TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

test_engine = create_async_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
    echo=False,
)

TestAsyncSessionLocal = async_sessionmaker(
    test_engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


@pytest_asyncio.fixture(scope="function")
async def db_engine():
    """Create test database engine for each test."""
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield test_engine
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await test_engine.dispose()


@pytest_asyncio.fixture
async def db_session(db_engine) -> AsyncSession:
    """Create a fresh database session for each test."""
    async with TestAsyncSessionLocal() as session:
        yield session
        await session.rollback()


@pytest_asyncio.fixture
async def client(db_session: AsyncSession) -> AsyncClient:
    """Create test client with overridden database dependency."""

    async def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        yield ac

    app.dependency_overrides.clear()


async def _get_or_create_role(db_session: AsyncSession, name: str, **kwargs) -> Role:
    """Get existing role or create new one."""
    from sqlalchemy import select
    result = await db_session.execute(select(Role).where(Role.name == name))
    role = result.scalar_one_or_none()
    if role:
        return role
    role = Role(name=name, **kwargs)
    db_session.add(role)
    await db_session.flush()
    return role


@pytest_asyncio.fixture
async def test_user(db_session: AsyncSession) -> User:
    """Create a test user."""
    role = await _get_or_create_role(
        db_session,
        "patient",
        description="Test patient role",
        permissions=["read:own_data", "analyze:symptoms"],
        is_system=True,
    )

    user = User(
        email="test@example.com",
        hashed_password=hash_password("testpassword123"),
        full_name="Test User",
        is_active=True,
        is_verified=True,
    )
    user.roles.append(role)
    db_session.add(user)
    await db_session.commit()
    await db_session.refresh(user)
    return user


@pytest_asyncio.fixture
async def test_admin(db_session: AsyncSession) -> User:
    """Create a test admin user."""
    role = await _get_or_create_role(
        db_session,
        "admin",
        description="Test admin role",
        permissions=["*"],
        is_system=True,
    )

    user = User(
        email="admin@example.com",
        hashed_password=hash_password("adminpassword123"),
        full_name="Admin User",
        is_active=True,
        is_verified=True,
        is_superuser=True,
    )
    user.roles.append(role)
    db_session.add(user)
    await db_session.commit()
    await db_session.refresh(user)
    return user


@pytest_asyncio.fixture
def user_token(test_user: User) -> str:
    """Generate access token for test user."""
    tokens = create_token_pair(
        user_id=str(test_user.id),
        email=test_user.email,
        roles=[r.name for r in test_user.roles],
    )
    return tokens.access_token


@pytest_asyncio.fixture
def admin_token(test_admin: User) -> str:
    """Generate access token for test admin."""
    tokens = create_token_pair(
        user_id=str(test_admin.id),
        email=test_admin.email,
        roles=[r.name for r in test_admin.roles],
    )
    return tokens.access_token


@pytest_asyncio.fixture
def auth_headers(user_token: str) -> dict:
    """Authorization headers for test user."""
    return {"Authorization": f"Bearer {user_token}"}


@pytest_asyncio.fixture
def admin_headers(admin_token: str) -> dict:
    """Authorization headers for test admin."""
    return {"Authorization": f"Bearer {admin_token}"}