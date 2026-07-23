/**
 * app/login/page.tsx — Login Page
 *
 * The main entry point for ZeroTrace.
 * 
 * Features:
 * - Username + password fields
 * - Device Trust and Location toggles (simulates Zero Trust context)
 * - Shows real-time risk score preview
 * - JWT token stored on success
 * - Redirects to the correct dashboard based on role
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginUser, verifyMfa } from "@/lib/api";
import { saveSession, getDashboardPath } from "@/lib/auth";

interface DenyDetail {
  message: string;
  reason: string;
  risk_score: number;
  decision: string;
  username?: string;
}

export default function LoginPage() {
  const router = useRouter();

  // Form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [deviceTrusted, setDeviceTrusted] = useState(true);
  const [locationKnown, setLocationKnown] = useState(true);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [denyDetail, setDenyDetail] = useState<DenyDetail | null>(null);
  const [requireMFA, setRequireMFA] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [mfaUsername, setMfaUsername] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setDenyDetail(null);
    setLoading(true);

    try {
      // Call the FastAPI login endpoint
      const response = await loginUser({
        username,
        password,
        device_trusted: deviceTrusted,
        location_known: locationKnown,
      });

      // Save token and user info to localStorage
      saveSession(response.access_token, {
        username: response.username,
        full_name: response.full_name,
        role: response.role,
      });

      // Redirect to the correct dashboard
      router.push(getDashboardPath(response.role));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed";

      // Check if this is a policy denial (structured error)
      try {
        const detail = JSON.parse(message) as DenyDetail;
        if (detail.decision === "Deny") {
          setDenyDetail(detail);
          return;
        } else if (detail.decision === "Require MFA") {
          setRequireMFA(true);
          setMfaUsername(detail.username || username);
          return;
        }
      } catch {
        // Not JSON, use plain error message
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  }

  async function handleMfaSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await verifyMfa(mfaUsername, mfaCode);
      saveSession(response.access_token, {
        username: response.username,
        full_name: response.full_name,
        role: response.role,
      });
      router.push(getDashboardPath(response.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : "MFA failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4">
            <span className="text-3xl">🔒</span>
          </div>
          <h1 className="text-3xl font-bold text-white">ZeroTrace</h1>
          <p className="text-gray-400 mt-1">Zero Trust Security Demo</p>
        </div>

        {/* Login card or MFA card */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-8">
          {requireMFA ? (
            <div>
              <h2 className="text-lg font-semibold text-white mb-2">MFA Required</h2>
              <p className="text-sm text-gray-400 mb-6">
                Your login attempt flagged a medium risk score. Please enter your 6-digit authentication code to proceed.
                <br /><br />
                <span className="text-yellow-500">Demo Code: 123456</span>
              </p>
              
              <form onSubmit={handleMfaSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">
                    Authentication Code
                  </label>
                  <input
                    type="text"
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    placeholder="123456"
                    required
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-500 text-center tracking-widest text-lg"
                  />
                </div>
                
                {error && (
                  <div className="bg-red-900/40 border border-red-700 rounded-lg p-3 text-sm text-red-300">
                    {error}
                  </div>
                )}
                
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-yellow-600 hover:bg-yellow-500 disabled:bg-yellow-800 disabled:cursor-not-allowed text-white font-semibold rounded-lg py-2.5 text-sm transition-colors"
                >
                  {loading ? "Verifying..." : "Verify Identity"}
                </button>
                
                <button
                  type="button"
                  onClick={() => {
                    setRequireMFA(false);
                    setMfaCode("");
                  }}
                  className="w-full mt-2 text-sm text-gray-500 hover:text-white transition-colors"
                >
                  Cancel and go back
                </button>
              </form>
            </div>
          ) : (
            <>
              <h2 className="text-lg font-semibold text-white mb-6">Sign In</h2>

              <form onSubmit={handleLogin} className="space-y-5">
            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Username
              </label>
              <input
                type="text"
                id="username-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. student1"
                required
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-500"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                id="password-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-500"
              />
            </div>

            {/* Zero Trust Context Inputs */}
            <div className="bg-gray-800 rounded-xl p-4 space-y-3">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                Zero Trust Context
              </p>
              <p className="text-xs text-gray-500">
                These simulate real-world device and location checks.
              </p>

              {/* Device Trust Toggle */}
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="text-sm text-gray-200 font-medium">💻 Trusted Device</p>
                  <p className="text-xs text-gray-500">Is this a known, registered device?</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeviceTrusted(!deviceTrusted)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    deviceTrusted ? "bg-blue-600" : "bg-gray-600"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      deviceTrusted ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </label>

              {/* Location Toggle */}
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="text-sm text-gray-200 font-medium">📍 Known Location</p>
                  <p className="text-xs text-gray-500">Is this a recognized location?</p>
                </div>
                <button
                  type="button"
                  onClick={() => setLocationKnown(!locationKnown)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    locationKnown ? "bg-blue-600" : "bg-gray-600"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      locationKnown ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </label>
            </div>

            {/* Error message */}
            {error && (
              <div className="bg-red-900/40 border border-red-700 rounded-lg p-3 text-sm text-red-300">
                {error}
              </div>
            )}

            {/* Deny detail (from policy engine) */}
            {denyDetail && (
              <div className="bg-red-900/40 border border-red-700 rounded-xl p-4 text-sm">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">❌</span>
                  <p className="font-bold text-red-300">Access Denied</p>
                  <span className="ml-auto text-xs bg-red-800 text-red-200 px-2 py-0.5 rounded-full">
                    Score: {denyDetail.risk_score}/100
                  </span>
                </div>
                <p className="text-red-300/80 text-xs leading-relaxed">{denyDetail.reason}</p>
                <p className="text-red-400 text-xs mt-2">
                  💡 Try enabling Trusted Device or MFA to increase your score.
                </p>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              id="login-button"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-semibold rounded-lg py-2.5 text-sm transition-colors"
            >
              {loading ? "Verifying..." : "Sign In"}
            </button>
          </form>

          {/* Demo credentials hint */}
          <div className="mt-6 pt-5 border-t border-gray-800">
            <p className="text-xs text-gray-500 font-medium mb-2">Demo Accounts</p>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {[
                { user: "student1", role: "Student", color: "text-emerald-400" },
                { user: "teacher1", role: "Teacher", color: "text-blue-400" },
                { user: "admin1", role: "Admin", color: "text-purple-400" },
              ].map((demo) => (
                <button
                  key={demo.user}
                  type="button"
                  onClick={() => {
                    setUsername(demo.user);
                    setPassword("pass123");
                  }}
                  className="bg-gray-800 hover:bg-gray-700 rounded-lg p-2 text-center transition-colors"
                >
                  <p className={`font-semibold ${demo.color}`}>{demo.role}</p>
                  <p className="text-gray-500">{demo.user}</p>
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-600 mt-2 text-center">
              Password for all accounts: <code className="text-gray-400">pass123</code>
            </p>
          </div>
            </>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-600 mt-6">
          ZeroTrace — University Cybersecurity Project • Group Delta
        </p>
      </div>
    </div>
  );
}
