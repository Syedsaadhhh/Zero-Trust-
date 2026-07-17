"""
routes/users.py — User management routes (Admin only)
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from database import get_session
from models import User, UserPublic
from auth import require_role

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get("/", response_model=list[UserPublic])
def list_all_users(
    session: Session = Depends(get_session),
    _admin = Depends(require_role(["admin"])),
):
    """Admin only: List all users in the system."""
    users = session.exec(select(User)).all()
    return users


@router.get("/students", response_model=list[UserPublic])
def list_students(
    session: Session = Depends(get_session),
    _teacher = Depends(require_role(["teacher", "admin"])),
):
    """Teacher/Admin: List all students with their risk profile."""
    students = session.exec(select(User).where(User.role == "student")).all()
    return students


@router.patch("/{user_id}/toggle-active")
def toggle_user_active(
    user_id: int,
    session: Session = Depends(get_session),
    _admin = Depends(require_role(["admin"])),
):
    """Admin only: Enable or disable a user account."""
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.is_active = not user.is_active
    session.add(user)
    session.commit()
    return {"message": f"User {user.username} is now {'active' if user.is_active else 'inactive'}"}


@router.patch("/{user_id}/toggle-mfa")
def toggle_user_mfa(
    user_id: int,
    session: Session = Depends(get_session),
    _admin = Depends(require_role(["admin"])),
):
    """Admin only: Toggle MFA for a user."""
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.mfa_enabled = not user.mfa_enabled
    session.add(user)
    session.commit()
    return {"message": f"MFA for {user.username} is now {'enabled' if user.mfa_enabled else 'disabled'}"}
