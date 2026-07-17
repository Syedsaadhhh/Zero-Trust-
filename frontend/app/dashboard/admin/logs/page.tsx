/**
 * app/dashboard/admin/logs/page.tsx — Admin audit logs page
 */

"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import AuditTable from "@/components/AuditTable";
import { getAuditLogs } from "@/lib/api";
import type { AuditLog } from "@/lib/api";

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAuditLogs().then(setLogs).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Audit Logs" subtitle="Complete login and access decision history">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">All Login Attempts ({logs.length})</h3>
          <p className="text-xs text-gray-500 mt-1">
            This is the TRACE in ZeroTrace — every access attempt is permanently recorded.
          </p>
        </div>
        <div className="p-5">
          {loading ? (
            <p className="text-gray-400 text-sm text-center py-8">Loading audit logs...</p>
          ) : (
            <AuditTable logs={logs} />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
