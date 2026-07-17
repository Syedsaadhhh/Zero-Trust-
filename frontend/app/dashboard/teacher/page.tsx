/**
 * app/dashboard/teacher/page.tsx — Teacher Dashboard
 *
 * Shows:
 * - List of all students with their risk scores
 * - Pending access requests to approve/reject
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import RiskBadge from "@/components/RiskBadge";
import { getStudents, getAllRequests, reviewRequest, calculateRisk } from "@/lib/api";
import { getStoredUser } from "@/lib/auth";
import type { User, AccessRequest } from "@/lib/api";

interface StudentWithRisk extends User {
  risk_score?: number;
  risk_level?: string;
}

export default function TeacherDashboard() {
  const user = getStoredUser();
  const router = useRouter();

  const [students, setStudents] = useState<StudentWithRisk[]>([]);
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState<number | null>(null);

  useEffect(() => {
    if (user?.role !== "teacher") {
      router.push("/login");
      return;
    }
    loadData();
  }, []);

  async function loadData() {
    try {
      const [studentList, requestList] = await Promise.all([
        getStudents(),
        getAllRequests(),
      ]);

      // Calculate risk score for each student
      const studentsWithRisk = await Promise.all(
        studentList.map(async (student) => {
          try {
            const risk = await calculateRisk({
              mfa_enabled: student.mfa_enabled,
              device_trusted: true,
              location_known: true,
              failed_login_attempts: student.failed_login_attempts,
            });
            return { ...student, risk_score: risk.score, risk_level: risk.level };
          } catch {
            return { ...student, risk_score: undefined, risk_level: undefined };
          }
        })
      );

      setStudents(studentsWithRisk);
      setRequests(requestList.filter((r) => r.status === "pending"));
    } catch (err) {
      console.error("Failed to load data:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleReview(requestId: number, action: "approve" | "reject") {
    setReviewing(requestId);
    try {
      await reviewRequest(requestId, action);
      await loadData();
    } catch (err) {
      console.error("Review failed:", err);
    } finally {
      setReviewing(null);
    }
  }

  return (
    <DashboardLayout
      title="Teacher Dashboard"
      subtitle="Monitor students and review access requests"
    >
      {loading ? (
        <div className="flex items-center justify-center h-48 text-gray-400">
          Loading student data...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Welcome */}
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-xl p-6 text-white">
            <p className="text-indigo-100 text-sm">Welcome back,</p>
            <h2 className="text-2xl font-bold">{user?.full_name}</h2>
            <p className="text-indigo-200 text-sm mt-1">@{user?.username} · Teacher</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm">
              <p className="text-2xl font-bold text-gray-800">{students.length}</p>
              <p className="text-sm text-gray-500 mt-1">Total Students</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm">
              <p className="text-2xl font-bold text-yellow-600">{requests.length}</p>
              <p className="text-sm text-gray-500 mt-1">Pending Requests</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm">
              <p className="text-2xl font-bold text-red-600">
                {students.filter((s) => (s.risk_score ?? 100) < 50).length}
              </p>
              <p className="text-sm text-gray-500 mt-1">High Risk Students</p>
            </div>
          </div>

          {/* Pending access requests */}
          {requests.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-4">
                ⏳ Pending Access Requests ({requests.length})
              </h3>
              <div className="space-y-3">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {req.student_username}
                      </p>
                      <p className="text-xs text-gray-500">
                        Requesting: <strong>{req.resource_name}</strong>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleReview(req.id, "approve")}
                        disabled={reviewing === req.id}
                        className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs px-3 py-1.5 rounded-lg font-medium transition-colors"
                      >
                        ✅ Approve
                      </button>
                      <button
                        onClick={() => handleReview(req.id, "reject")}
                        disabled={reviewing === req.id}
                        className="bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-xs px-3 py-1.5 rounded-lg font-medium transition-colors"
                      >
                        ❌ Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Student list */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-gray-200">
              <h3 className="font-semibold text-gray-800">👥 Student Risk Profiles</h3>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Student
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    MFA
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Failed Logins
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Risk Score
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-medium text-gray-900">{student.full_name}</p>
                      <p className="text-xs text-gray-400">@{student.username}</p>
                    </td>
                    <td className="py-3 px-4">
                      {student.mfa_enabled ? (
                        <span className="text-emerald-600 font-medium text-xs">✅ Enabled</span>
                      ) : (
                        <span className="text-red-500 font-medium text-xs">❌ Disabled</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-sm font-medium ${
                          student.failed_login_attempts > 2
                            ? "text-red-600"
                            : student.failed_login_attempts > 0
                            ? "text-yellow-600"
                            : "text-gray-600"
                        }`}
                      >
                        {student.failed_login_attempts}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {student.risk_score !== undefined ? (
                        <RiskBadge
                          score={student.risk_score}
                          level={student.risk_level!}
                          size="sm"
                        />
                      ) : (
                        <span className="text-gray-400 text-xs">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {student.is_active ? (
                        <span className="text-xs text-emerald-600 font-medium">Active</span>
                      ) : (
                        <span className="text-xs text-red-500 font-medium">Inactive</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
