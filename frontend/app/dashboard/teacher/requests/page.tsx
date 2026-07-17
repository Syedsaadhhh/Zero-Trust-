/**
 * app/dashboard/teacher/requests/page.tsx — Teacher requests management
 */

"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { getAllRequests, reviewRequest } from "@/lib/api";
import type { AccessRequest } from "@/lib/api";

export default function TeacherRequestsPage() {
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState<number | null>(null);

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const data = await getAllRequests();
      setRequests(data);
    } finally {
      setLoading(false);
    }
  }

  async function handleReview(id: number, action: "approve" | "reject") {
    setReviewing(id);
    try {
      await reviewRequest(id, action);
      await load();
    } finally {
      setReviewing(null);
    }
  }

  const statusStyle: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-emerald-100 text-emerald-700",
    rejected: "bg-red-100 text-red-700",
  };

  return (
    <DashboardLayout title="Access Requests" subtitle="Review student resource requests">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">All Requests ({requests.length})</h3>
        </div>
        {loading ? (
          <p className="p-5 text-gray-400 text-sm">Loading...</p>
        ) : requests.length === 0 ? (
          <p className="p-5 text-gray-400 text-sm">No requests yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                {["Student", "Resource", "Submitted", "Status", "Actions"].map((h) => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {requests.map((req) => (
                <tr key={req.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-800">{req.student_username}</td>
                  <td className="py-3 px-4 text-gray-600">{req.resource_name}</td>
                  <td className="py-3 px-4 text-gray-500 text-xs">
                    {new Date(req.submitted_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`capitalize text-xs font-semibold px-2 py-1 rounded-full ${statusStyle[req.status] || ""}`}>
                      {req.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {req.status === "pending" ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleReview(req.id, "approve")}
                          disabled={reviewing === req.id}
                          className="text-xs bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-2 py-1 rounded"
                        >✅ Approve</button>
                        <button
                          onClick={() => handleReview(req.id, "reject")}
                          disabled={reviewing === req.id}
                          className="text-xs bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white px-2 py-1 rounded"
                        >❌ Reject</button>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">Reviewed by {req.reviewed_by}</span>
                    )}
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
