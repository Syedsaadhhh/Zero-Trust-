"""
auth.py — JWT Authentication

Handles:
  - Creating JWT tokens when a user logs in
  - Verifying JWT tokens on protected routes
  - The /api/auth/login endpoint
"""

import os
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from sqlmodel import Session, select

from database import get_session, verify_password, hash_password
from models import User, AuditLog, LoginRequest, LoginResponse, MfaVerifyRequest
from risk_engine import calculate_risk_score
from policy_engine import make_access_decision

# ── JWT Configuration ────────────────────────────────────────────────────────
# In production, store SECRET_KEY in an environment variable
SECRET_KEY = os.getenv("SECRET_KEY", "zerotrace-university-secret-key-2024")
ALGORITHM = "HS256"
TOKEN_EXPIRE_HOURS = 8  # Token valid for 8 hours

router = APIRouter(prefix="/api/auth", tags=["Authentication"])
security = HTTPBearer()


def create_jwt_token(username: str, role: str) -> str:
    """
    Create a JWT token that encodes the user's identity and role.
    
    The token contains:
      - sub: username (subject)
      - role: user's role
      - exp: expiry timestamp
    
    The token is signed with SECRET_KEY so it can't be tampered with.
    """
    expire = datetime.utcnow() + timedelta(hours=TOKEN_EXPIRE_HOURS)
    payload = {
        "sub": username,   # "sub" = subject (standard JWT claim)
        "role": role,
        "exp": expire,
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decode_jwt_token(token: str) -> dict | None:
    """
    Decode and verify a JWT token.
    Returns the payload dict, or None if invalid/expired.
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    session: Session = Depends(get_session),
) -> User:
    """
    FastAPI dependency — extracts and validates the JWT from the request header.
    Use this in any route that requires authentication:
      @router.get("/protected")
      def protected_route(user = Depends(get_current_user)):
          ...
    """
    token = credentials.credentials
    payload = decode_jwt_token(token)

    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token. Please log in again.",
        )

    username = payload.get("sub")
    user = session.exec(select(User).where(User.username == username)).first()

    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or account is disabled.",
        )

    return user


def require_role(allowed_roles: list[str]):
    """
    Factory that creates a role-checking dependency.
    
    Usage:
      @router.get("/admin-only")
      def admin_route(user = Depends(require_role(["admin"]))):
          ...
    """
    def check_role(user: User = Depends(get_current_user)) -> User:
        if user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required role: {allowed_roles}",
            )
        return user
    return check_role


# ── Login Endpoint ───────────────────────────────────────────────────────────

@router.post("/login", response_model=LoginResponse)
def login(request: LoginRequest, http_request: Request, session: Session = Depends(get_session)):
    """
    Main login endpoint.
    
    Steps:
    1. Find the user by username
    2. Verify the password
    3. Calculate the risk score using the Zero Trust risk engine
    4. Make an access decision using the policy engine
    5. Log the attempt to the audit log
    6. Return a JWT token (if allowed) or an error
    """

    # Step 1: Find user
    user = session.exec(select(User).where(User.username == request.username)).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Username not found.",
        )

    # Step 2: Verify password
    if not verify_password(request.password, user.hashed_password):
        # Increment failed attempt counter
        user.failed_login_attempts += 1
        session.add(user)
        session.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password.",
        )

    # Step 3: Calculate risk score (Zero Trust check)
    risk_result = calculate_risk_score(
        mfa_enabled=user.mfa_enabled,
        device_trusted=request.device_trusted,
        location_known=request.location_known,
        failed_login_attempts=user.failed_login_attempts,
    )

    # Step 4: Make policy decision
    policy_result = make_access_decision(risk_result["score"])

    # helper to read IP (works behind proxies too)
    xff = http_request.headers.get("x-forwarded-for")
    client_ip = xff.split(",")[0].strip() if xff else (http_request.client.host if http_request.client else "unknown")

    # Step 5: Write to audit log (TRACE — every attempt is recorded)
    audit_entry = AuditLog(
        username=user.username,
        role=user.role,
        risk_score=risk_result["score"],
        decision=policy_result["decision"],
        ip_address=client_ip,
        device_trusted=request.device_trusted,
        location_known=request.location_known,
    )
    session.add(audit_entry)

    # Step 6: Handle decision
    if policy_result["decision"] == "Deny":
        session.commit()  # Save the audit log before returning error
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "message": "Access Denied by Zero Trust Policy",
                "reason": policy_result["reason"],
                "risk_score": risk_result["score"],
                "decision": "Deny",
            },
        )

    if policy_result["decision"] == "Require MFA":
        session.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "message": "Additional verification required.",
                "reason": policy_result["reason"],
                "risk_score": risk_result["score"],
                "decision": "Require MFA",
                "username": user.username,
            },
        )

    # Reset failed attempts on successful login
    user.failed_login_attempts = 0
    session.add(user)
    session.commit()

    # Create and return JWT token
    token = create_jwt_token(username=user.username, role=user.role)

    return LoginResponse(
        access_token=token,
        token_type="bearer",
        role=user.role,
        username=user.username,
        full_name=user.full_name,
    )


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    """Return the currently logged-in user's profile."""
    return {
        "username": current_user.username,
        "full_name": current_user.full_name,
        "role": current_user.role,
        "mfa_enabled": current_user.mfa_enabled,
        "is_active": current_user.is_active,
    }


@router.post("/mfa-verify", response_model=LoginResponse)
def mfa_verify(request: MfaVerifyRequest, session: Session = Depends(get_session)):
    """
    Step 2 of login for users required to provide MFA.
    Accepts '123456' as the universal demo code.
    """
    if request.code != "123456":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid MFA code. Use '123456' for the demo."
        )

    user = session.exec(select(User).where(User.username == request.username)).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    # Reset failed attempts after successful MFA
    user.failed_login_attempts = 0
    session.add(user)
    session.commit()

    token = create_jwt_token(username=user.username, role=user.role)

    return LoginResponse(
        access_token=token,
        token_type="bearer",
        role=user.role,
        username=user.username,
        full_name=user.full_name,
    )
