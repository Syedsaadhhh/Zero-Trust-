/**
 * app/dashboard/teacher/students/page.tsx — Full student list for teachers
 */

"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import RiskBadge from "@/components/RiskBadge";
import { getStudents, calculateRisk } from "@/lib/api";
import type { User } from "@/lib/api";

interface StudentWithRisk extends User {
  risk_score?: number;
  risk_level?: string;
  risk_decision?: string;
}

export default function TeacherStudentsPage() {
  const [students, setStudents] = useState<StudentWithRisk[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const list = await getStudents();
        const withRisk = await Promise.all(
          list.map(async (s) => {
            try {
              const risk = await calculateRisk({
                mfa_enabled: s.mfa_enabled,
                device_trusted: true,
                location_known: true,
                failed_login_attempts: s.failed_login_attempts,
              });
              return { ...s, risk_score: risk.score, risk_level: risk.level, risk_decision: risk.decision };
            } catch {
              return s;
            }
          })
        );
        setStudents(withRisk);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <DashboardLayout title="Students" subtitle="All student risk profiles">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">Student Risk Profiles</h3>
        </div>
        {loading ? (
          <p className="p-5 text-gray-400 text-sm">Loading...</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                {["Student", "MFA", "Failed Logins", "Risk Score", "Decision", "Account"].map((h) => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {students.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <p className="font-medium text-gray-900">{s.full_name}</p>
                    <p className="text-xs text-gray-400">@{s.username}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-medium ${s.mfa_enabled ? "text-emerald-600" : "text-red-500"}`}>
                      {s.mfa_enabled ? "✅ On" : "❌ Off"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-sm font-medium ${s.failed_login_attempts > 2 ? "text-red-600" : s.failed_login_attempts > 0 ? "text-yellow-600" : "text-gray-600"}`}>
                      {s.failed_login_attempts}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {s.risk_score !== undefined ? (
                      <RiskBadge score={s.risk_score} level={s.risk_level!} size="sm" />
                    ) : "—"}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-semibold ${s.risk_decision === "Allow" ? "text-emerald-600" : s.risk_decision === "Require MFA" ? "text-yellow-600" : "text-red-600"}`}>
                      {s.risk_decision || "—"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-medium ${s.is_active ? "text-emerald-600" : "text-red-500"}`}>
                      {s.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}
