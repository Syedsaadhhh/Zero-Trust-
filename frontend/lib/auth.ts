/**
 * lib/auth.ts — Authentication helpers
 *
 * Handles JWT token storage, retrieval, and user session management.
 * Tokens are stored in localStorage (simple and easy to understand).
 */

const TOKEN_KEY = "zerotrace_token";
const USER_KEY = "zerotrace_user";

export interface StoredUser {
  username: string;
  full_name: string;
  role: string;
}

/**
 * Save the JWT token and user info after a successful login.
 */
export function saveSession(token: string, user: StoredUser): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/**
 * Get the stored JWT token. Returns null if not logged in.
 */
export function getToken(): string | null {
  if (typeof window === "undefined") return null; // SSR safety
  return localStorage.getItem(TOKEN_KEY);
}

/**
 * Get the stored user object. Returns null if not logged in.
 */
export function getStoredUser(): StoredUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

/**
 * Check if the user is currently logged in.
 */
export function isLoggedIn(): boolean {
  return !!getToken();
}

/**
 * Clear all session data (logout).
 */
export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

/**
 * Get the dashboard URL for a given role.
 * Used to redirect users after login.
 */
export function getDashboardPath(role: string): string {
  switch (role) {
    case "student":
      return "/dashboard/student";
    case "teacher":
      return "/dashboard/teacher";
    case "admin":
      return "/dashboard/admin";
    default:
      return "/login";
  }
}
