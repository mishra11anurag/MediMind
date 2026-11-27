"""
MediMind – Declarative Base
----------------------------
SQLAlchemy 2.0 declarative base with common configuration.
"""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Base class for all database models."""

    pass