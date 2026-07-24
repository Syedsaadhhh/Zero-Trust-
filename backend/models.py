"""
models.py - Database models for ZeroTrace

We use SQLModel which combines SQLAlchemy (database) and Pydantic (validation).
This keeps the code clean: one class handles both the DB table and API schema.
"""

from typing import Optional
from sqlmodel import SQLModel, Field
from datetime import datetime


class User(SQLModel, table=True):
    """
    Represents a user in the system.
    Each user has a role: student, teacher, or admin.
    """
    id: int = Field(default=None, primary_key=True)
    username: str = Field(unique=True, index=True)
    # Password is stored as a bcrypt hash - NEVER plain text
    hashed_password: str
    role: str  # "student", "teacher", or "admin"
    full_name: str
    # Security attributes used by the risk engine
    mfa_enabled: bool = Field(default=False)
    is_active: bool = Field(default=True)
    failed_login_attempts: int = Field(default=0)
    created_at: datetime = Field(default_factory=datetime.utcnow)


class AuditLog(SQLModel, table=True):
    """
    Every login attempt is recorded here.
    This is the "TRACE" part of ZERO TRACE: every access decision is logged.
    """
    id: int = Field(default=None, primary_key=True)
    username: str
    role: str
    login_time: datetime = Field(default_factory=datetime.utcnow)
    risk_score: int
    decision: str  # "Allow", "Require MFA", or "Deny"
    ip_address: Optional[str] = Field(default="unknown")
    device_trusted: bool
    location_known: bool


class AccessRequest(SQLModel, table=True):
    """
    Students can submit access requests.
    Teachers can approve or reject them.
    """
    id: int = Field(default=None, primary_key=True)
    student_username: str
    resource_name: str  # e.g. "Lab Results", "Grade Records"
    status: str = Field(default="pending")  # "pending", "approved", "rejected"
    submitted_at: datetime = Field(default_factory=datetime.utcnow)
    reviewed_by: Optional[str] = Field(default=None)


# ── Pydantic schemas (for API request/response bodies) ────────────────────────

class LoginRequest(SQLModel):
    """Data the client sends when logging in."""
    username: str
    password: str
    # These simulate the Zero Trust context checks on the login form
    device_trusted: bool = False
    location_known: bool = False


class LoginResponse(SQLModel):
    """Data we send back after successful login."""
    access_token: str
    token_type: str = "bearer"
    role: str
    username: str
    full_name: str


class MfaVerifyRequest(SQLModel):
    """Data the client sends for MFA verification."""
    username: str
    code: str


class RiskRequest(SQLModel):
    """Data needed to calculate a risk score."""
    mfa_enabled: bool
    device_trusted: bool
    location_known: bool
    failed_login_attempts: int


class RiskResponse(SQLModel):
    """The calculated risk score and its label."""
    score: int
    level: str      # "safe", "medium", or "high"
    decision: str   # "Allow", "Require MFA", or "Deny"
    breakdown: dict  # Shows how each factor contributed to the score


class UserPublic(SQLModel):
    """Safe version of User to return from API (no password hash)."""
    id: int
    username: str
    full_name: str
    role: str
    mfa_enabled: bool
    is_active: bool
    failed_login_attempts: int
    created_at: datetime
