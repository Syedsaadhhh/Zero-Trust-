/**
 * components/RiskBadge.tsx — Color-coded risk score badge
 *
 * Displays the risk score as a colored badge:
 *   🟢 Green  = Safe (80–100)
 *   🟡 Yellow = Medium (50–79)
 *   🔴 Red    = High Risk (0–49)
 */

import { getRiskLevelStyles } from "@/lib/utils";

interface RiskBadgeProps {
  score: number;
  level: string;
  size?: "sm" | "md" | "lg";
}

export default function RiskBadge({ score, level, size = "md" }: RiskBadgeProps) {
  const styles = getRiskLevelStyles(level);

  const sizeClass =
    size === "sm"
      ? "text-xs px-2 py-0.5"
      : size === "lg"
      ? "text-base px-4 py-2"
      : "text-sm px-3 py-1";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${styles.bg} ${styles.text} ${styles.border} ${sizeClass}`}
    >
      {styles.icon} {styles.label} ({score})
    </span>
  );
}
