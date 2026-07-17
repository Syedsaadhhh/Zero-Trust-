"""
risk_engine.py — Zero Trust Risk Score Calculator

This is the core of ZERO TRACE.
It takes context about a login request and calculates a risk score (0-100).

Higher score = SAFER (less risk).
Lower score = MORE RISKY.

No AI, no machine learning — just simple if/else rules that are easy to explain.
"""


def calculate_risk_score(
    mfa_enabled: bool,
    device_trusted: bool,
    location_known: bool,
    failed_login_attempts: int,
) -> dict:
    """
    Calculate a risk score from 0 to 100 based on security context.
    
    Scoring rules (from the project spec):
      Device Trusted  → +30 points
      MFA Enabled     → +30 points
      Known Location  → +20 points
      No Failed Logins → +20 points  (reduced for each failed attempt)
    
    Returns a dict with:
      - score: the final number (0-100)
      - level: "safe", "medium", or "high" (risk level label)
      - breakdown: dict showing each factor's contribution
    """
    score = 0
    breakdown = {}

    # ── Factor 1: Device Trust ──────────────────────────────────────
    if device_trusted:
        score += 30
        breakdown["device_trusted"] = {"points": 30, "status": "trusted"}
    else:
        breakdown["device_trusted"] = {"points": 0, "status": "unknown"}

    # ── Factor 2: Multi-Factor Authentication ───────────────────────
    if mfa_enabled:
        score += 30
        breakdown["mfa_enabled"] = {"points": 30, "status": "enabled"}
    else:
        breakdown["mfa_enabled"] = {"points": 0, "status": "disabled"}

    # ── Factor 3: Login Location ────────────────────────────────────
    if location_known:
        score += 20
        breakdown["location_known"] = {"points": 20, "status": "known"}
    else:
        breakdown["location_known"] = {"points": 0, "status": "unknown"}

    # ── Factor 4: Failed Login Attempts ─────────────────────────────
    # 0 attempts = full 20 points
    # 1-2 attempts = 10 points (suspicious but not critical)
    # 3+ attempts = 0 points (high risk indicator)
    if failed_login_attempts == 0:
        login_points = 20
        login_status = "clean"
    elif failed_login_attempts <= 2:
        login_points = 10
        login_status = "warning"
    else:
        login_points = 0
        login_status = "suspicious"

    score += login_points
    breakdown["failed_logins"] = {
        "points": login_points,
        "attempts": failed_login_attempts,
        "status": login_status,
    }

    # ── Determine Risk Level ────────────────────────────────────────
    # Note: Higher score = safer. These thresholds match the policy engine.
    if score >= 80:
        level = "safe"
    elif score >= 50:
        level = "medium"
    else:
        level = "high"

    return {
        "score": score,
        "level": level,
        "breakdown": breakdown,
    }


def get_risk_label(score: int) -> str:
    """Return a human-readable label for the risk level."""
    if score >= 80:
        return "🟢 Safe"
    elif score >= 50:
        return "🟡 Medium Risk"
    else:
        return "🔴 High Risk"
