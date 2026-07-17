/**
 * app/dashboard/student/requests/page.tsx — Student Requests Page
 */

"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { getMyRequests, submitAccessRequest } from "@/lib/api";
import type { AccessRequest } from "@/lib/api";

export default function StudentRequestsPage() {
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [resource, setResource] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadRequests();
  }, []);

  async function loadRequests() {
    try {
      const data = await getMyRequests();
      setRequests(data);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!resource.trim()) return;
    setSubmitting(true);
    try {
      await submitAccessRequest(resource);
      setResource("");
      await loadRequests();
    } finally {
      setSubmitting(false);
    }
  }

  const statusStyle: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-emerald-100 text-emerald-700",
    rejected: "bg-red-100 text-red-700",
  };

  return (
    <DashboardLayout title="Access Requests" subtitle="Request and track resource access">
      <div className="space-y-5">
        {/* Submit form */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-3">New Request</h3>
          <form onSubmit={handleSubmit} className="flex gap-3">
            <input
              type="text"
              value={resource}
              onChange={(e) => setResource(e.target.value)}
              placeholder="Resource name (e.g. Lab Results)"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={submitting || !resource.trim()}
              className="bg-blue-600 hover:bg-blue-500 disabled:bg-blue-300 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              {submitting ? "Submitting..." : "Submit"}
            </button>
          </form>
        </div>

        {/* Request list */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-200">
            <h3 className="font-semibold text-gray-800">My Requests</h3>
          </div>
          {loading ? (
            <p className="p-5 text-gray-400 text-sm">Loading...</p>
          ) : requests.length === 0 ? (
            <p className="p-5 text-gray-400 text-sm">No requests yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {["Resource", "Submitted", "Reviewed By", "Status"].map((h) => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-800">{req.resource_name}</td>
                    <td className="py-3 px-4 text-gray-500">
                      {new Date(req.submitted_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-gray-500">{req.reviewed_by || "—"}</td>
                    <td className="py-3 px-4">
                      <span className={`capitalize text-xs font-semibold px-2 py-1 rounded-full ${statusStyle[req.status] || ""}`}>
                        {req.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
