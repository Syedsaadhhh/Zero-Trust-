/**
 * lib/utils.ts — Shared utility functions
 *
 * Centralizes duplicate UI logic such as risk level and decision styling.
 */

/**
 * Returns color classes and icons for a given risk level.
 * @param level "safe", "medium", or "high"
 */
export function getRiskLevelStyles(level: string) {
  if (level === "safe") {
    return {
      bg: "bg-emerald-100",
      text: "text-emerald-700",
      border: "border-emerald-300",
      icon: "🟢",
      label: "Safe",
      barColor: "bg-emerald-500",
      textColor: "text-emerald-600",
    };
  } else if (level === "medium") {
    return {
      bg: "bg-yellow-100",
      text: "text-yellow-700",
      border: "border-yellow-300",
      icon: "🟡",
      label: "Medium Risk",
      barColor: "bg-yellow-500",
      textColor: "text-yellow-600",
    };
  } else {
    // "high" or any other unrecognized level
    return {
      bg: "bg-red-100",
      text: "text-red-700",
      border: "border-red-300",
      icon: "🔴",
      label: "High Risk",
      barColor: "bg-red-500",
      textColor: "text-red-600",
    };
  }
}

/**
 * Returns styles for a Zero Trust policy decision.
 * @param decision "Allow", "Require MFA", or "Deny"
 */
export function getDecisionStyles(decision: string) {
  if (decision === "Allow") {
    return {
      bg: "bg-emerald-50",
      border: "border-emerald-300",
      text: "text-emerald-800",
      badge: "bg-emerald-600 text-white",
      icon: "✅",
    };
  } else if (decision === "Require MFA") {
    return {
      bg: "bg-yellow-50",
      border: "border-yellow-300",
      text: "text-yellow-800",
      badge: "bg-yellow-500 text-white",
      icon: "⚠️",
    };
  } else {
    // "Deny"
    return {
      bg: "bg-red-50",
      border: "border-red-300",
      text: "text-red-800",
      badge: "bg-red-600 text-white",
      icon: "❌",
    };
  }
}
