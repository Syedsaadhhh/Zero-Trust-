"""
routes/risk.py — Risk and Policy engine API routes
"""

from fastapi import APIRouter, Depends
from sqlmodel import Session

from database import get_session
from models import RiskRequest, RiskResponse, User
from risk_engine import calculate_risk_score
from policy_engine import make_access_decision, get_policy_rules
from auth import get_current_user

router = APIRouter(prefix="/api/risk", tags=["Risk Engine"])


@router.post("/calculate", response_model=RiskResponse)
def calculate_risk(
    request: RiskRequest,
    current_user: User = Depends(get_current_user),
):
    """
    Calculate risk score for a given set of security context inputs.
    Any authenticated user can call this to see their risk profile.
    """
    result = calculate_risk_score(
        mfa_enabled=request.mfa_enabled,
        device_trusted=request.device_trusted,
        location_known=request.location_known,
        failed_login_attempts=request.failed_login_attempts,
    )

    policy = make_access_decision(result["score"])

    return RiskResponse(
        score=result["score"],
        level=result["level"],
        decision=policy["decision"],
        breakdown=result["breakdown"],
    )


@router.get("/policies")
def get_policies(current_user: User = Depends(get_current_user)):
    """Return the current policy rules. Any authenticated user can view these."""
    return get_policy_rules()


@router.get("/my-score")
def get_my_risk_score(
    current_user: User = Depends(get_current_user),
):
    """
    Calculate and return the current user's risk score
    based on their stored profile (for the dashboard widget).
    Assumes device trusted and location known since they are logged in.
    """
    result = calculate_risk_score(
        mfa_enabled=current_user.mfa_enabled,
        device_trusted=True,  # They're logged in, so device passed initial check
        location_known=True,
        failed_login_attempts=current_user.failed_login_attempts,
    )

    policy = make_access_decision(result["score"])

    return {
        "score": result["score"],
        "level": result["level"],
        "decision": policy["decision"],
        "breakdown": result["breakdown"],
        "icon": policy["icon"],
        "reason": policy["reason"],
    }
