/**
 * app/dashboard/admin/page.tsx — Admin Dashboard
 *
 * Shows:
 * - Overall risk statistics
 * - All users with management controls
 * - Audit logs table
 * - Active policy rules
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import AuditTable from "@/components/AuditTable";
import RiskBadge from "@/components/RiskBadge";
import {
  getAllUsers,
  getAuditLogs,
  getAuditStats,
  getPolicies,
  toggleUserActive,
  toggleUserMfa,
} from "@/lib/api";
import { getStoredUser } from "@/lib/auth";
import type { User, AuditLog, AuditStats } from "@/lib/api";

interface Policy {
  name: string;
  condition: string;
  action: string;
  description: string;
  color: string;
}

export default function AdminDashboard() {
  const user = getStoredUser();
  const router = useRouter();

  const [users, setUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [stats, setStats] = useState<AuditStats | null>(null);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "logs" | "policies">(
    "overview"
  );
  const [togglingUser, setTogglingUser] = useState<number | null>(null);

  useEffect(() => {
    if (user?.role !== "admin") {
      router.push("/login");
      return;
    }
    loadData();
  }, []);

  async function loadData() {
    try {
      const [userList, logList, statsData, policyList] = await Promise.all([
        getAllUsers(),
        getAuditLogs(),
        getAuditStats(),
        getPolicies(),
      ]);
      setUsers(userList);
      setLogs(logList);
      setStats(statsData);
      setPolicies(policyList);
    } catch (err) {
      console.error("Failed to load admin data:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleActive(userId: number) {
    setTogglingUser(userId);
    try {
      await toggleUserActive(userId);
      await loadData();
    } finally {
      setTogglingUser(null);
    }
  }

  async function handleToggleMfa(userId: number) {
    setTogglingUser(userId);
    try {
      await toggleUserMfa(userId);
      await loadData();
    } finally {
      setTogglingUser(null);
    }
  }

  const policyColorMap: Record<string, string> = {
    green: "bg-emerald-50 border-emerald-200 text-emerald-800",
    yellow: "bg-yellow-50 border-yellow-200 text-yellow-800",
    red: "bg-red-50 border-red-200 text-red-800",
  };

  return (
    <DashboardLayout title="Admin Dashboard" subtitle="System overview and management">
      {loading ? (
        <div className="flex items-center justify-center h-48 text-gray-400">
          Loading system data...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Welcome */}
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-xl p-6 text-white">
            <p className="text-purple-100 text-sm">Welcome back,</p>
            <h2 className="text-2xl font-bold">{user?.full_name}</h2>
            <p className="text-purple-200 text-sm mt-1">@{user?.username} · Administrator</p>
          </div>

          {/* Stats cards */}
          {stats && (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { label: "Total Logins", value: stats.total_logins, color: "text-gray-700" },
                { label: "Allowed", value: stats.allowed, color: "text-emerald-600" },
                { label: "MFA Required", value: stats.mfa_required, color: "text-yellow-600" },
                { label: "Denied", value: stats.denied, color: "text-red-600" },
                {
                  label: "Avg Risk Score",
                  value: `${stats.avg_risk_score}`,
                  color: "text-blue-600",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm"
                >
                  <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          )}

          {/* Tab navigation */}
          <div className="flex gap-2 border-b border-gray-200">
            {(["overview", "users", "logs", "policies"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${
                  activeTab === tab
                    ? "border-b-2 border-blue-600 text-blue-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab === "logs" ? "Audit Logs" : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Role breakdown */}
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                <h3 className="font-semibold text-gray-800 mb-4">👥 Users by Role</h3>
                {["student", "teacher", "admin"].map((role) => {
                  const count = users.filter((u) => u.role === role).length;
                  const color =
                    role === "admin"
                      ? "bg-purple-600"
                      : role === "teacher"
                      ? "bg-blue-600"
                      : "bg-emerald-600";
                  return (
                    <div key={role} className="flex items-center gap-3 mb-3">
                      <span className="text-sm capitalize text-gray-600 w-16">{role}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${color}`}
                          style={{ width: `${(count / users.length) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-700">{count}</span>
                    </div>
                  );
                })}
              </div>

              {/* Recent logs preview */}
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                <h3 className="font-semibold text-gray-800 mb-4">📝 Recent Decisions</h3>
                <div className="space-y-2">
                  {logs.slice(0, 5).map((log) => {
                    const color =
                      log.decision === "Allow"
                        ? "text-emerald-600"
                        : log.decision === "Require MFA"
                        ? "text-yellow-600"
                        : "text-red-600";
                    return (
                      <div key={log.id} className="flex justify-between items-center text-sm py-1">
                        <span className="text-gray-600">{log.username}</span>
                        <div className="flex items-center gap-2">
                          <RiskBadge
                            score={log.risk_score}
                            level={
                              log.risk_score >= 80
                                ? "safe"
                                : log.risk_score >= 50
                                ? "medium"
                                : "high"
                            }
                            size="sm"
                          />
                          <span className={`font-semibold text-xs ${color}`}>{log.decision}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === "users" && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-200">
                <h3 className="font-semibold text-gray-800">All Users</h3>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    {["User", "Role", "MFA", "Status", "Failed Logins", "Actions"].map((h) => (
                      <th
                        key={h}
                        className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <p className="font-medium text-gray-900">{u.full_name}</p>
                        <p className="text-xs text-gray-400">@{u.username}</p>
                      </td>
                      <td className="py-3 px-4 capitalize text-gray-600">{u.role}</td>
                      <td className="py-3 px-4">
                        {u.mfa_enabled ? (
                          <span className="text-emerald-600 text-xs font-medium">✅ On</span>
                        ) : (
                          <span className="text-red-500 text-xs font-medium">❌ Off</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {u.is_active ? (
                          <span className="text-emerald-600 text-xs font-medium">Active</span>
                        ) : (
                          <span className="text-red-500 text-xs font-medium">Inactive</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-600">{u.failed_login_attempts}</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleToggleMfa(u.id)}
                            disabled={togglingUser === u.id}
                            className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-2 py-1 rounded transition-colors"
                          >
                            Toggle MFA
                          </button>
                          <button
                            onClick={() => handleToggleActive(u.id)}
                            disabled={togglingUser === u.id}
                            className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded transition-colors"
                          >
                            {u.is_active ? "Disable" : "Enable"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "logs" && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-200">
                <h3 className="font-semibold text-gray-800">
                  📝 Full Audit Log ({logs.length} entries)
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Every login attempt is recorded — this is the TRACE in ZeroTrace.
                </p>
              </div>
              <div className="p-5">
                <AuditTable logs={logs} />
              </div>
            </div>
          )}

          {activeTab === "policies" && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                <h3 className="font-semibold text-gray-800 mb-1">🛡️ Active Security Policies</h3>
                <p className="text-sm text-gray-500 mb-4">
                  These are the Zero Trust access rules currently enforced by the system.
                </p>
                <div className="space-y-3">
                  {policies.map((policy) => (
                    <div
                      key={policy.name}
                      className={`rounded-xl border p-4 ${policyColorMap[policy.color] || ""}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-semibold text-sm">{policy.name}</h4>
                        <span className="text-xs font-bold px-2 py-1 rounded-full bg-white/60">
                          {policy.action}
                        </span>
                      </div>
                      <p className="text-xs opacity-70 mb-1">
                        <code>{policy.condition}</code>
                      </p>
                      <p className="text-xs opacity-80">{policy.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Scoring explanation */}
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                <h3 className="font-semibold text-gray-800 mb-4">⚙️ Risk Score Calculation</h3>
                <div className="space-y-2 text-sm">
                  {[
                    { factor: "Device Trusted", points: "+30", color: "text-emerald-600" },
                    { factor: "MFA Enabled", points: "+30", color: "text-emerald-600" },
                    { factor: "Known Location", points: "+20", color: "text-emerald-600" },
                    { factor: "No Failed Logins", points: "+20", color: "text-emerald-600" },
                    { factor: "1–2 Failed Logins", points: "+10", color: "text-yellow-600" },
                    { factor: "3+ Failed Logins", points: "+0", color: "text-red-600" },
                  ].map((item) => (
                    <div key={item.factor} className="flex justify-between items-center py-1.5 border-b border-gray-100">
                      <span className="text-gray-600">{item.factor}</span>
                      <span className={`font-bold ${item.color}`}>{item.points}</span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center pt-2 font-bold">
                    <span>Maximum Score</span>
                    <span className="text-emerald-600">100</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
