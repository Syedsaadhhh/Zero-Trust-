"""Test script to verify the backend works correctly."""
# -*- coding: utf-8 -*-
import sys
import os

# Force UTF-8 output so Windows console doesn't fail on special chars
sys.stdout.reconfigure(encoding='utf-8')

# Add backend dir to path
sys.path.insert(0, os.path.dirname(__file__))

try:
    from database import create_db_and_tables, seed_demo_users
    from risk_engine import calculate_risk_score
    from policy_engine import make_access_decision

    # Test 1: DB setup
    create_db_and_tables()
    seed_demo_users()
    print("[OK] Database: Tables created and users seeded")

    # Test 2: Risk engine - max score (all good)
    result = calculate_risk_score(
        mfa_enabled=True,
        device_trusted=True,
        location_known=True,
        failed_login_attempts=0,
    )
    assert result["score"] == 100, f"Expected 100, got {result['score']}"
    assert result["level"] == "safe"
    print(f"[OK] Risk Engine (max): Score={result['score']}, Level={result['level']}")

    # Test 3: Risk engine - zero score (all bad)
    result2 = calculate_risk_score(
        mfa_enabled=False,
        device_trusted=False,
        location_known=False,
        failed_login_attempts=5,
    )
    assert result2["score"] == 0
    assert result2["level"] == "high"
    print(f"[OK] Risk Engine (min): Score={result2['score']}, Level={result2['level']}")

    # Test 4: Risk engine - medium score
    result3 = calculate_risk_score(
        mfa_enabled=True,
        device_trusted=False,
        location_known=True,
        failed_login_attempts=0,
    )
    # MFA(30) + location(20) + no_fails(20) = 70
    assert result3["score"] == 70, f"Expected 70, got {result3['score']}"
    assert result3["level"] == "medium"
    print(f"[OK] Risk Engine (med): Score={result3['score']}, Level={result3['level']}")

    # Test 5: Policy engine
    decision = make_access_decision(100)
    assert decision["decision"] == "Allow"
    print(f"[OK] Policy Engine (Allow): {decision['decision']}")

    decision2 = make_access_decision(60)
    assert decision2["decision"] == "Require MFA"
    print(f"[OK] Policy Engine (MFA): {decision2['decision']}")

    decision3 = make_access_decision(30)
    assert decision3["decision"] == "Deny"
    print(f"[OK] Policy Engine (Deny): {decision3['decision']}")

    print("\n[PASS] All backend tests passed! Backend is working correctly.")

except AssertionError as e:
    print(f"[FAIL] Assertion failed: {e}")
    sys.exit(1)
except Exception as e:
    print(f"[FAIL] Test failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
