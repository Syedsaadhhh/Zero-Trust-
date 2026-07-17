/**
 * components/RiskBadge.tsx — Color-coded risk score badge
 *
 * Displays the risk score as a colored badge:
 *   🟢 Green  = Safe (80–100)
 *   🟡 Yellow = Medium (50–79)
 *   🔴 Red    = High Risk (0–49)
 */

interface RiskBadgeProps {
  score: number;
  level: string;
  size?: "sm" | "md" | "lg";
}

export default function RiskBadge({ score, level, size = "md" }: RiskBadgeProps) {
  // Choose colors based on risk level
  const colorClass =
    level === "safe"
      ? "bg-emerald-100 text-emerald-700 border-emerald-300"
      : level === "medium"
      ? "bg-yellow-100 text-yellow-700 border-yellow-300"
      : "bg-red-100 text-red-700 border-red-300";

  const icon =
    level === "safe" ? "🟢" : level === "medium" ? "🟡" : "🔴";

  const label =
    level === "safe" ? "Safe" : level === "medium" ? "Medium Risk" : "High Risk";

  const sizeClass =
    size === "sm"
      ? "text-xs px-2 py-0.5"
      : size === "lg"
      ? "text-base px-4 py-2"
      : "text-sm px-3 py-1";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${colorClass} ${sizeClass}`}
    >
      {icon} {label} ({score})
    </span>
  );
}
