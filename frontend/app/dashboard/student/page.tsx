/**
 * app/dashboard/student/page.tsx — Student Dashboard
 *
 * Shows:
 * - Welcome card
 * - Current risk score with progress bar
 * - Access decision (Allow/MFA/Deny)
 * - Recent login activity
 * - Access request button
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import RiskScoreCard from "@/components/RiskScoreCard";
import DecisionCard from "@/components/DecisionCard";
import { getMyRiskScore, getMyLogs, getMyRequests, submitAccessRequest } from "@/lib/api";
import { getStoredUser } from "@/lib/auth";
import type { RiskScore, AuditLog, AccessRequest } from "@/lib/api";

export default function StudentDashboard() {
  const user = getStoredUser();
  const router = useRouter();

  const [riskScore, setRiskScore] = useState<RiskScore | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestResource, setRequestResource] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Only students can see this page
    if (user?.role !== "student") {
      router.push("/login");
      return;
    }
    loadData();
  }, []);

  async function loadData() {
    try {
      const [score, myLogs, myRequests] = await Promise.all([
        getMyRiskScore(),
        getMyLogs(),
        getMyRequests(),
      ]);
      setRiskScore(score);
      setLogs(myLogs.slice(0, 5)); // Show last 5 entries
      setRequests(myRequests);
    } catch (err) {
      console.error("Failed to load data:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitRequest() {
    if (!requestResource.trim()) return;
    setSubmitting(true);
    try {
      await submitAccessRequest(requestResource);
      setRequestResource("");
      await loadData(); // Refresh requests
    } catch (err) {
      console.error("Failed to submit request:", err);
    } finally {
      setSubmitting(false);
    }
  }

  function getStatusBadge(status: string) {
    const styles =
      status === "approved"
        ? "bg-emerald-100 text-emerald-700"
        : status === "rejected"
        ? "bg-red-100 text-red-700"
        : "bg-yellow-100 text-yellow-700";
    return (
      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${styles}`}>
        {status}
      </span>
    );
  }

  return (
    <DashboardLayout
      title="Student Dashboard"
      subtitle="Your Zero Trust security overview"
    >
      {loading ? (
        <div className="flex items-center justify-center h-48 text-gray-400">
          Loading your security profile...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Welcome card */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
            <p className="text-blue-100 text-sm">Welcome back,</p>
            <h2 className="text-2xl font-bold">{user?.full_name}</h2>
            <p className="text-blue-200 text-sm mt-1">
              @{user?.username} · Student
            </p>
          </div>

          {/* Risk Score + Decision */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {riskScore && (
              <RiskScoreCard
                score={riskScore.score}
                level={riskScore.level}
                breakdown={riskScore.breakdown}
              />
            )}
            {riskScore && (
              <DecisionCard
                decision={riskScore.decision}
                reason={riskScore.reason || "Based on your current security profile."}
                riskScore={riskScore.score}
              />
            )}
          </div>

          {/* Access Request */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-1">📋 Request Resource Access</h3>
            <p className="text-sm text-gray-500 mb-4">
              Submit a request for access to university resources.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                id="resource-request-input"
                value={requestResource}
                onChange={(e) => setRequestResource(e.target.value)}
                placeholder="e.g. Lab Results, Research Database..."
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                id="submit-request-btn"
                onClick={handleSubmitRequest}
                disabled={submitting || !requestResource.trim()}
                className="bg-blue-600 hover:bg-blue-500 disabled:bg-blue-300 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                {submitting ? "Sending..." : "Submit"}
              </button>
            </div>
          </div>

          {/* My Requests */}
          {requests.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-4">My Access Requests</h3>
              <div className="space-y-2">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-800">{req.resource_name}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(req.submitted_at).toLocaleDateString()}
                        {req.reviewed_by && ` · Reviewed by ${req.reviewed_by}`}
                      </p>
                    </div>
                    {getStatusBadge(req.status)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Activity */}
          {logs.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-4">Recent Login Activity</h3>
              <div className="space-y-2">
                {logs.map((log) => {
                  const decisionColor =
                    log.decision === "Allow"
                      ? "text-emerald-600"
                      : log.decision === "Require MFA"
                      ? "text-yellow-600"
                      : "text-red-600";
                  return (
                    <div
                      key={log.id}
                      className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                    >
                      <div>
                        <p className="text-sm text-gray-700">
                          Login attempt — Score: <strong>{log.risk_score}</strong>
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(log.login_time).toLocaleString()}
                        </p>
                      </div>
                      <span className={`text-sm font-semibold ${decisionColor}`}>
                        {log.decision}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
