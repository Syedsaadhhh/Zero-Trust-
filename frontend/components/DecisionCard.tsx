/**
 * components/DecisionCard.tsx — Access decision display card
 *
 * Shows the Zero Trust policy decision (Allow / Require MFA / Deny)
 * with a clear colored card.
 */

interface DecisionCardProps {
  decision: string;
  reason: string;
  riskScore?: number;
}

export default function DecisionCard({ decision, reason, riskScore }: DecisionCardProps) {
  const styles =
    decision === "Allow"
      ? {
          bg: "bg-emerald-50",
          border: "border-emerald-300",
          text: "text-emerald-800",
          badge: "bg-emerald-600 text-white",
          icon: "✅",
        }
      : decision === "Require MFA"
      ? {
          bg: "bg-yellow-50",
          border: "border-yellow-300",
          text: "text-yellow-800",
          badge: "bg-yellow-500 text-white",
          icon: "⚠️",
        }
      : {
          bg: "bg-red-50",
          border: "border-red-300",
          text: "text-red-800",
          badge: "bg-red-600 text-white",
          icon: "❌",
        };

  return (
    <div className={`rounded-xl border-2 p-5 ${styles.bg} ${styles.border}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{styles.icon}</span>
          <span className={`text-sm font-bold rounded-full px-3 py-1 ${styles.badge}`}>
            {decision}
          </span>
        </div>
        {riskScore !== undefined && (
          <span className={`text-sm font-medium ${styles.text}`}>
            Score: {riskScore}/100
          </span>
        )}
      </div>
      <p className={`text-sm leading-relaxed ${styles.text}`}>{reason}</p>
    </div>
  );
}
