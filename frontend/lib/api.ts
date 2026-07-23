/**
 * lib/api.ts — API helper functions
 *
 * All calls to the FastAPI backend go through here.
 * This keeps the rest of the app clean — no raw fetch() calls scattered everywhere.
 */

// The backend URL — read from environment variable
// In development: http://localhost:8000
// In production: your Railway/Render URL
const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://zero-trust-production.up.railway.app";

/**
 * Generic fetch wrapper with automatic JWT token injection.
 * All authenticated requests use this function.
 */
async function apiFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = localStorage.getItem("zerotrace_token");

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  return response;
}

// ── Types ────────────────────────────────────────────────────────────────────

export interface LoginPayload {
  username: string;
  password: string;
  device_trusted: boolean;
  location_known: boolean;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  role: string;
  username: string;
  full_name: string;
}

export interface RiskScore {
  score: number;
  level: string;
  decision: string;
  breakdown: Record<string, { points: number; status: string; attempts?: number }>;
  icon?: string;
  reason?: string;
}

export interface AuditLog {
  id: number;
  username: string;
  role: string;
  login_time: string;
  risk_score: number;
  decision: string;
  device_trusted: boolean;
  location_known: boolean;
}

export interface User {
  id: number;
  username: string;
  full_name: string;
  role: string;
  mfa_enabled: boolean;
  is_active: boolean;
  failed_login_attempts: number;
  created_at: string;
}

export interface AuditStats {
  total_logins: number;
  allowed: number;
  denied: number;
  mfa_required: number;
  avg_risk_score: number;
}

export interface AccessRequest {
  id: number;
  student_username: string;
  resource_name: string;
  status: string;
  submitted_at: string;
  reviewed_by: string | null;
}

// ── Auth API ─────────────────────────────────────────────────────────────────

export async function loginUser(payload: LoginPayload): Promise<LoginResponse> {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const error = await res.json();
    // Handle Deny response from policy engine
    if (error.detail && typeof error.detail === "object") {
      throw new Error(JSON.stringify(error.detail));
    }
    throw new Error(error.detail || "Login failed");
  }

  return res.json();
}

export async function verifyMfa(username: string, code: string): Promise<LoginResponse> {
  const res = await fetch(`${API_URL}/api/auth/mfa-verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, code }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.detail || "MFA verification failed");
  }

  return res.json();
}

export async function getMyProfile() {
  const res = await apiFetch("/api/auth/me");
  if (!res.ok) throw new Error("Failed to fetch profile");
  return res.json();
}

// ── Risk API ─────────────────────────────────────────────────────────────────

export async function getMyRiskScore(): Promise<RiskScore> {
  const res = await apiFetch("/api/risk/my-score");
  if (!res.ok) throw new Error("Failed to fetch risk score");
  return res.json();
}

export async function calculateRisk(params: {
  mfa_enabled: boolean;
  device_trusted: boolean;
  location_known: boolean;
  failed_login_attempts: number;
}): Promise<RiskScore> {
  const res = await apiFetch("/api/risk/calculate", {
    method: "POST",
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error("Failed to calculate risk");
  return res.json();
}

export async function getPolicies() {
  const res = await apiFetch("/api/risk/policies");
  if (!res.ok) throw new Error("Failed to fetch policies");
  return res.json();
}

// ── Audit API ─────────────────────────────────────────────────────────────────

export async function getAuditLogs(): Promise<AuditLog[]> {
  const res = await apiFetch("/api/audit/logs");
  if (!res.ok) throw new Error("Failed to fetch audit logs");
  return res.json();
}

export async function getMyLogs(): Promise<AuditLog[]> {
  const res = await apiFetch("/api/audit/my-logs");
  if (!res.ok) throw new Error("Failed to fetch logs");
  return res.json();
}

export async function getAuditStats(): Promise<AuditStats> {
  const res = await apiFetch("/api/audit/stats");
  if (!res.ok) throw new Error("Failed to fetch stats");
  return res.json();
}

// ── Users API ─────────────────────────────────────────────────────────────────

export async function getAllUsers(): Promise<User[]> {
  const res = await apiFetch("/api/users/");
  if (!res.ok) throw new Error("Failed to fetch users");
  return res.json();
}

export async function getStudents(): Promise<User[]> {
  const res = await apiFetch("/api/users/students");
  if (!res.ok) throw new Error("Failed to fetch students");
  return res.json();
}

export async function toggleUserActive(userId: number) {
  const res = await apiFetch(`/api/users/${userId}/toggle-active`, {
    method: "PATCH",
  });
  if (!res.ok) throw new Error("Failed to toggle user");
  return res.json();
}

export async function toggleUserMfa(userId: number) {
  const res = await apiFetch(`/api/users/${userId}/toggle-mfa`, {
    method: "PATCH",
  });
  if (!res.ok) throw new Error("Failed to toggle MFA");
  return res.json();
}

// ── Access Requests API ───────────────────────────────────────────────────────

export async function getMyRequests(): Promise<AccessRequest[]> {
  const res = await apiFetch("/api/requests/my");
  if (!res.ok) throw new Error("Failed to fetch requests");
  return res.json();
}

export async function getAllRequests(): Promise<AccessRequest[]> {
  const res = await apiFetch("/api/requests/");
  if (!res.ok) throw new Error("Failed to fetch requests");
  return res.json();
}

export async function submitAccessRequest(resourceName: string) {
  const res = await apiFetch(`/api/requests/?resource_name=${encodeURIComponent(resourceName)}`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to submit request");
  return res.json();
}

export async function reviewRequest(requestId: number, action: "approve" | "reject") {
  const res = await apiFetch(`/api/requests/${requestId}/review?action=${action}`, {
    method: "PATCH",
  });
  if (!res.ok) throw new Error("Failed to review request");
  return res.json();
}
