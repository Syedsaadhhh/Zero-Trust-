/**
 * app/dashboard/admin/policies/page.tsx — Admin policies page
 */

"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { getPolicies } from "@/lib/api";

interface Policy {
  name: string;
  condition: string;
  action: string;
  description: string;
  color: string;
}

export default function AdminPoliciesPage() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPolicies().then(setPolicies).catch(console.error).finally(() => setLoading(false));
  }, []);

  const colorMap: Record<string, string> = {
    green: "bg-emerald-50 border-emerald-300 text-emerald-800",
    yellow: "bg-yellow-50 border-yellow-300 text-yellow-800",
    red: "bg-red-50 border-red-300 text-red-800",
  };

  return (
    <DashboardLayout title="Security Policies" subtitle="Active Zero Trust access control rules">
      <div className="space-y-5">
        {/* Policy cards */}
        <div className="space-y-4">
          {loading ? (
            <p className="text-gray-400 text-sm">Loading policies...</p>
          ) : (
            policies.map((p) => (
              <div key={p.name} className={`rounded-xl border-2 p-5 ${colorMap[p.color] || ""}`}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-base">{p.name}</h3>
                  <span className="text-xs font-bold bg-white/60 border border-current rounded-full px-3 py-1">
                    {p.action}
                  </span>
                </div>
                <p className="text-sm font-medium mb-1">
                  <span className="opacity-60">Condition:</span>{" "}
                  <code className="bg-white/40 px-1 rounded">{p.condition}</code>
                </p>
                <p className="text-sm opacity-80">{p.description}</p>
              </div>
            ))
          )}
        </div>

        {/* Risk scoring table */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4">⚙️ Risk Score Breakdown</h3>
          <p className="text-xs text-gray-500 mb-4">
            Each factor contributes points to the final risk score (0–100). Higher = safer.
          </p>
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200">
              <tr>
                <th className="text-left py-2 text-xs font-semibold text-gray-500 uppercase">Factor</th>
                <th className="text-left py-2 text-xs font-semibold text-gray-500 uppercase">Condition</th>
                <th className="text-right py-2 text-xs font-semibold text-gray-500 uppercase">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {[
                ["Device Trust", "Device is registered and trusted", "+30", "text-emerald-600"],
                ["MFA", "Multi-Factor Authentication is enabled", "+30", "text-emerald-600"],
                ["Location", "Login from a recognized location", "+20", "text-emerald-600"],
                ["Login History (clean)", "0 failed attempts", "+20", "text-emerald-600"],
                ["Login History (warning)", "1–2 failed attempts", "+10", "text-yellow-600"],
                ["Login History (suspicious)", "3+ failed attempts", "+0", "text-red-600"],
              ].map(([factor, cond, pts, color]) => (
                <tr key={factor} className="hover:bg-gray-50">
                  <td className="py-2.5 font-medium text-gray-800">{factor}</td>
                  <td className="py-2.5 text-gray-500 text-xs">{cond}</td>
                  <td className={`py-2.5 text-right font-bold ${color}`}>{pts}</td>
                </tr>
              ))}
              <tr className="border-t-2 border-gray-300">
                <td className="py-2.5 font-bold text-gray-900">Maximum Score</td>
                <td></td>
                <td className="py-2.5 text-right font-bold text-emerald-600">100</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
