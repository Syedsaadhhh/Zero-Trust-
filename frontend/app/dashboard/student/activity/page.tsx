/**
 * app/dashboard/student/activity/page.tsx — Student Activity Page
 * Shows full login history for the student.
 */

"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import AuditTable from "@/components/AuditTable";
import { getMyLogs } from "@/lib/api";
import type { AuditLog } from "@/lib/api";

export default function StudentActivityPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyLogs()
      .then(setLogs)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="My Activity" subtitle="Your complete login history">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">Login History</h3>
          <p className="text-xs text-gray-500 mt-1">
            Each row shows a login attempt, its risk score, and the access decision made.
          </p>
        </div>
        <div className="p-5">
          {loading ? (
            <p className="text-center text-gray-400 py-8">Loading...</p>
          ) : (
            <AuditTable logs={logs} />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
