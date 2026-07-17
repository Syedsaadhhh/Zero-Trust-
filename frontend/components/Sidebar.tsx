/**
 * components/Sidebar.tsx — Navigation sidebar
 *
 * Shows different menu items depending on user role:
 *   - Student: Dashboard, Activity, Access Requests
 *   - Teacher: Dashboard, Students, Requests
 *   - Admin: Dashboard, Users, Audit Logs, Policies
 */

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearSession, getStoredUser } from "@/lib/auth";

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

const studentNav: NavItem[] = [
  { label: "Dashboard", href: "/dashboard/student", icon: "🏠" },
  { label: "My Activity", href: "/dashboard/student/activity", icon: "📊" },
  { label: "Access Requests", href: "/dashboard/student/requests", icon: "📋" },
];

const teacherNav: NavItem[] = [
  { label: "Dashboard", href: "/dashboard/teacher", icon: "🏠" },
  { label: "Students", href: "/dashboard/teacher/students", icon: "👥" },
  { label: "Requests", href: "/dashboard/teacher/requests", icon: "📋" },
];

const adminNav: NavItem[] = [
  { label: "Dashboard", href: "/dashboard/admin", icon: "🏠" },
  { label: "Users", href: "/dashboard/admin/users", icon: "👤" },
  { label: "Audit Logs", href: "/dashboard/admin/logs", icon: "📝" },
  { label: "Policies", href: "/dashboard/admin/policies", icon: "🛡️" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = getStoredUser();

  // Pick the right navigation menu for this role
  const navItems =
    user?.role === "admin"
      ? adminNav
      : user?.role === "teacher"
      ? teacherNav
      : studentNav;

  function handleLogout() {
    clearSession();
    router.push("/login");
  }

  const roleBadgeColor =
    user?.role === "admin"
      ? "bg-purple-100 text-purple-700"
      : user?.role === "teacher"
      ? "bg-blue-100 text-blue-700"
      : "bg-emerald-100 text-emerald-700";

  return (
    <aside className="w-64 min-h-screen bg-gray-900 text-white flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xl">🔒</span>
          <span className="text-lg font-bold text-white">ZeroTrace</span>
        </div>
        <p className="text-xs text-gray-400">Zero Trust Security Demo</p>
      </div>

      {/* User info */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gray-600 flex items-center justify-center text-sm font-bold">
            {user?.full_name?.charAt(0) || "?"}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {user?.full_name || "Unknown"}
            </p>
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${roleBadgeColor}`}
            >
              {user?.role || "unknown"}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-gray-300 hover:bg-gray-800 hover:text-white"
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-700">
        <Link
          href="/about"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors mb-1"
        >
          <span>ℹ️</span>
          <span>About Project</span>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-gray-800 hover:text-red-300 transition-colors"
        >
          <span>🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
