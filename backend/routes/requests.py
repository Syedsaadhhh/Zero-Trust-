"""
routes/requests.py — Access request management routes
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from database import get_session
from models import AccessRequest, User
from auth import get_current_user, require_role

router = APIRouter(prefix="/api/requests", tags=["Access Requests"])


@router.get("/")
def get_all_requests(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role(["teacher", "admin"])),
):
    """Teacher/Admin: View all student access requests."""
    requests = session.exec(
        select(AccessRequest).order_by(AccessRequest.submitted_at.desc())
    ).all()
    return requests


@router.get("/my")
def get_my_requests(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    """Student: View your own access requests."""
    requests = session.exec(
        select(AccessRequest).where(
            AccessRequest.student_username == current_user.username
        )
    ).all()
    return requests


@router.post("/")
def submit_request(
    resource_name: str,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role(["student"])),
):
    """Student: Submit a new resource access request."""
    new_request = AccessRequest(
        student_username=current_user.username,
        resource_name=resource_name,
        status="pending",
    )
    session.add(new_request)
    session.commit()
    session.refresh(new_request)
    return new_request


@router.patch("/{request_id}/review")
def review_request(
    request_id: int,
    action: str,  # "approve" or "reject"
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role(["teacher", "admin"])),
):
    """Teacher/Admin: Approve or reject an access request."""
    req = session.get(AccessRequest, request_id)
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")

    if action not in ["approve", "reject"]:
        raise HTTPException(status_code=400, detail="Action must be 'approve' or 'reject'")

    req.status = "approved" if action == "approve" else "rejected"
    req.reviewed_by = current_user.username
    session.add(req)
    session.commit()
    return req
