/**
 * components/AuditTable.tsx — Audit log table component
 *
 * Displays login history in a clean table with:
 * - Username, Role, Time, Risk Score, Decision
 */

import RiskBadge from "./RiskBadge";

interface AuditLog {
  id: number;
  username: string;
  role: string;
  login_time: string;
  risk_score: number;
  decision: string;
  device_trusted: boolean;
  location_known: boolean;
}

interface AuditTableProps {
  logs: AuditLog[];
}

function getDecisionStyle(decision: string) {
  if (decision === "Allow")
    return "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (decision === "Require MFA")
    return "bg-yellow-100 text-yellow-700 border-yellow-200";
  return "bg-red-100 text-red-700 border-red-200";
}

function getRiskLevel(score: number) {
  if (score >= 80) return "safe";
  if (score >= 50) return "medium";
  return "high";
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AuditTable({ logs }: AuditTableProps) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-2xl mb-2">📋</p>
        <p className="text-sm">No audit logs yet.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-3 px-4 font-semibold text-gray-500 uppercase tracking-wide text-xs">
              User
            </th>
            <th className="text-left py-3 px-4 font-semibold text-gray-500 uppercase tracking-wide text-xs">
              Role
            </th>
            <th className="text-left py-3 px-4 font-semibold text-gray-500 uppercase tracking-wide text-xs">
              Time
            </th>
            <th className="text-left py-3 px-4 font-semibold text-gray-500 uppercase tracking-wide text-xs">
              Risk Score
            </th>
            <th className="text-left py-3 px-4 font-semibold text-gray-500 uppercase tracking-wide text-xs">
              Device
            </th>
            <th className="text-left py-3 px-4 font-semibold text-gray-500 uppercase tracking-wide text-xs">
              Decision
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {logs.map((log) => (
            <tr key={log.id} className="hover:bg-gray-50 transition-colors">
              <td className="py-3 px-4 font-medium text-gray-900">{log.username}</td>
              <td className="py-3 px-4">
                <span className="capitalize text-gray-600">{log.role}</span>
              </td>
              <td className="py-3 px-4 text-gray-500">{formatDate(log.login_time)}</td>
              <td className="py-3 px-4">
                <RiskBadge
                  score={log.risk_score}
                  level={getRiskLevel(log.risk_score)}
                  size="sm"
                />
              </td>
              <td className="py-3 px-4 text-gray-500">
                {log.device_trusted ? "✅ Trusted" : "❓ Unknown"}
              </td>
              <td className="py-3 px-4">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-semibold border ${getDecisionStyle(
                    log.decision
                  )}`}
                >
                  {log.decision}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
