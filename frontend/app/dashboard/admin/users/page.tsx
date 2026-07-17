/**
 * app/dashboard/admin/users/page.tsx — Admin user management page
 */

"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { getAllUsers, toggleUserActive, toggleUserMfa } from "@/lib/api";
import type { User } from "@/lib/api";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<number | null>(null);

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      setUsers(await getAllUsers());
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleActive(id: number) {
    setToggling(id);
    try { await toggleUserActive(id); await load(); } finally { setToggling(null); }
  }

  async function handleToggleMfa(id: number) {
    setToggling(id);
    try { await toggleUserMfa(id); await load(); } finally { setToggling(null); }
  }

  return (
    <DashboardLayout title="User Management" subtitle="Manage all user accounts">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">All Users ({users.length})</h3>
        </div>
        {loading ? <p className="p-5 text-gray-400 text-sm">Loading...</p> : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                {["User", "Role", "MFA", "Failed Logins", "Status", "Actions"].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <p className="font-medium text-gray-900">{u.full_name}</p>
                    <p className="text-xs text-gray-400">@{u.username}</p>
                  </td>
                  <td className="py-3 px-4 capitalize text-gray-600">{u.role}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-medium ${u.mfa_enabled ? "text-emerald-600" : "text-red-500"}`}>
                      {u.mfa_enabled ? "✅ Enabled" : "❌ Disabled"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{u.failed_login_attempts}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-medium ${u.is_active ? "text-emerald-600" : "text-red-500"}`}>
                      {u.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button onClick={() => handleToggleMfa(u.id)} disabled={toggling === u.id}
                        className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-2 py-1 rounded">
                        Toggle MFA
                      </button>
                      <button onClick={() => handleToggleActive(u.id)} disabled={toggling === u.id}
                        className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded">
                        {u.is_active ? "Disable" : "Enable"}
                      </button>
                    </div>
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
