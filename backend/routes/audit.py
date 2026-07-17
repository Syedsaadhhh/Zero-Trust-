"""
routes/audit.py — Audit log routes
"""

from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from database import get_session
from models import AuditLog
from auth import require_role, get_current_user, User

router = APIRouter(prefix="/api/audit", tags=["Audit Logs"])


@router.get("/logs")
def get_audit_logs(
    session: Session = Depends(get_session),
    _admin = Depends(require_role(["admin"])),
):
    """
    Admin only: Retrieve all audit logs.
    Shows every login attempt with risk score and decision.
    """
    logs = session.exec(select(AuditLog).order_by(AuditLog.login_time.desc())).all()
    return logs


@router.get("/my-logs")
def get_my_logs(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    """Any user: Get your own login history."""
    logs = session.exec(
        select(AuditLog)
        .where(AuditLog.username == current_user.username)
        .order_by(AuditLog.login_time.desc())
    ).all()
    return logs


@router.get("/stats")
def get_stats(
    session: Session = Depends(get_session),
    _admin = Depends(require_role(["admin"])),
):
    """Admin only: Get overview statistics for the admin dashboard."""
    all_logs = session.exec(select(AuditLog)).all()
    all_users_query = session.exec(select(AuditLog.username).distinct()).all()

    total_logins = len(all_logs)
    allowed = sum(1 for log in all_logs if log.decision == "Allow")
    denied = sum(1 for log in all_logs if log.decision == "Deny")
    mfa_required = sum(1 for log in all_logs if log.decision == "Require MFA")

    avg_score = (
        sum(log.risk_score for log in all_logs) / total_logins
        if total_logins > 0
        else 0
    )

    return {
        "total_logins": total_logins,
        "allowed": allowed,
        "denied": denied,
        "mfa_required": mfa_required,
        "avg_risk_score": round(avg_score, 1),
    }
