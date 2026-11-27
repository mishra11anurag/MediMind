"""
MediMind – Health Routes
-------------------------
Health check endpoints for monitoring.
"""

from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from database.session import get_db
from config import settings

router = APIRouter(prefix="/health", tags=["Health"])


@router.get("", response_model=dict)
async def health_check() -> dict:
    """
    Basic health check - no dependencies.
    Used by load balancers.
    """
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/ready", response_model=dict)
async def readiness_check(db: AsyncSession = Depends(get_db)) -> dict:
    """
    Readiness check - verifies database connectivity.
    Used by Kubernetes/container orchestrators.
    """
    try:
        await db.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)}"

    return {
        "status": "ready" if db_status == "connected" else "not_ready",
        "service": settings.APP_NAME,
        "database": db_status,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }