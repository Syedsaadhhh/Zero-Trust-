"""
policy_engine.py — Zero Trust Access Policy Engine

After the risk engine calculates a score, the policy engine
makes the final access decision.

Rules:
  Score >= 80  → Allow
  Score 50-79  → Require MFA (step-up authentication)
  Score < 50   → Deny

This is the "never trust, always verify" principle in code form.
"""


def make_access_decision(risk_score: int) -> dict:
    """
    Make an access control decision based on the risk score.
    
    Args:
        risk_score: Integer from 0 to 100 (higher = safer)
    
    Returns:
        A dict with:
          - decision: "Allow", "Require MFA", or "Deny"
          - reason: A human-readable explanation
          - color: UI color hint ("green", "yellow", "red")
    """

    # ── Policy Rule 1: Low Risk → Full Access ──────────────────────
    if risk_score >= 80:
        return {
            "decision": "Allow",
            "reason": (
                "Risk score is high enough. "
                "Device is trusted, MFA is active, and location is recognized. "
                "Access is granted."
            ),
            "color": "green",
            "icon": "✅",
        }

    # ── Policy Rule 2: Medium Risk → Require Additional Verification ─
    elif risk_score >= 50:
        return {
            "decision": "Require MFA",
            "reason": (
                "Risk score is moderate. "
                "Some security factors are missing or suspicious. "
                "Additional MFA verification is required before access is granted."
            ),
            "color": "yellow",
            "icon": "⚠️",
        }

    # ── Policy Rule 3: High Risk → Block Access ───────────────────
    else:
        return {
            "decision": "Deny",
            "reason": (
                "Risk score is too low. "
                "Multiple security factors failed: device is unknown, "
                "MFA is not active, or too many failed login attempts. "
                "Access is denied and this attempt is logged."
            ),
            "color": "red",
            "icon": "❌",
        }


def get_policy_rules() -> list:
    """
    Return the current policy rules in a readable format.
    Used by the Admin dashboard to display the active policies.
    """
    return [
        {
            "name": "High Trust Access",
            "condition": "Risk Score ≥ 80",
            "action": "Allow",
            "description": "Full access granted to all resources",
            "color": "green",
        },
        {
            "name": "Medium Trust — Step-Up",
            "condition": "Risk Score 50–79",
            "action": "Require MFA",
            "description": "Additional MFA verification required",
            "color": "yellow",
        },
        {
            "name": "Low Trust — Block",
            "condition": "Risk Score < 50",
            "action": "Deny",
            "description": "Access denied and attempt is logged",
            "color": "red",
        },
    ]
