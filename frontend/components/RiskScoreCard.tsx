/**
 * components/RiskScoreCard.tsx — Risk score display with progress bar
 *
 * Displays the user's current risk score as a visual progress bar.
 * Color changes based on the risk level.
 */

interface RiskScoreCardProps {
  score: number;
  level: string;
  breakdown?: Record<string, { points: number; status: string; attempts?: number }>;
}

export default function RiskScoreCard({ score, level, breakdown }: RiskScoreCardProps) {
  // Color for the progress bar
  const barColor =
    level === "safe"
      ? "bg-emerald-500"
      : level === "medium"
      ? "bg-yellow-500"
      : "bg-red-500";

  const textColor =
    level === "safe"
      ? "text-emerald-600"
      : level === "medium"
      ? "text-yellow-600"
      : "text-red-600";

  const levelLabel =
    level === "safe" ? "🟢 Safe" : level === "medium" ? "🟡 Medium Risk" : "🔴 High Risk";

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <h3 className="text-sm font-medium text-gray-500 mb-3">Risk Score</h3>

      {/* Score number */}
      <div className="flex items-end gap-2 mb-2">
        <span className={`text-4xl font-bold ${textColor}`}>{score}</span>
        <span className="text-gray-400 text-lg mb-1">/ 100</span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-100 rounded-full h-3 mb-3">
        <div
          className={`h-3 rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${score}%` }}
        />
      </div>

      {/* Level label */}
      <p className={`text-sm font-semibold ${textColor}`}>{levelLabel}</p>

      {/* Breakdown (optional) */}
      {breakdown && (
        <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
            Score Breakdown
          </p>
          {Object.entries(breakdown).map(([factor, data]) => {
            const factorLabels: Record<string, string> = {
              device_trusted: "Device Trust",
              mfa_enabled: "MFA Enabled",
              location_known: "Known Location",
              failed_logins: "Login History",
            };
            return (
              <div key={factor} className="flex justify-between items-center text-xs">
                <span className="text-gray-600">{factorLabels[factor] || factor}</span>
                <span
                  className={`font-semibold ${
                    data.points > 0 ? "text-emerald-600" : "text-red-400"
                  }`}
                >
                  +{data.points}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
