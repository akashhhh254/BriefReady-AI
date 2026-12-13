import { useState } from "react";
import { ShieldAlert, Wrench } from "lucide-react";
import { useBrief } from "../context/BriefContext";
import { PriorityBadge } from "../components/StatusIndicators";
import type { RiskLevel } from "../shared/types";

export function RiskAnalysisPage() {
  const { analysis } = useBrief();
  const [filter, setFilter] = useState<"all" | RiskLevel>("all");

  if (!analysis) return null;

  const risks = analysis.risks;
  const visible =
    filter === "all" ? risks : risks.filter((r) => r.priority === filter);

  const highCount = risks.filter((r) => r.priority === "high").length;
  const medCount = risks.filter((r) => r.priority === "medium").length;
  const lowCount = risks.filter((r) => r.priority === "low").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            Risk Analysis
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Delivery, estimation, and scope risks derived from unclear or missing client
            details.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg self-start">
          {(
            [
              { id: "all", label: `All (${risks.length})` },
              { id: "high", label: `High (${highCount})` },
              { id: "medium", label: `Medium (${medCount})` },
              { id: "low", label: `Low (${lowCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer tabular-nums ${
                filter === tab.id
                  ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-600 dark:text-slate-400">
          No risks match the selected priority level.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((risk) => (
            <article
              key={risk.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <ShieldAlert
                    className={`w-5 h-5 shrink-0 ${
                      risk.priority === "high"
                        ? "text-rose-600 dark:text-rose-400"
                        : risk.priority === "medium"
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-slate-500"
                    }`}
                    aria-hidden="true"
                  />
                  <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
                    {risk.title}
                  </h2>
                </div>
                <PriorityBadge priority={risk.priority} />
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {risk.explanation}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3.5">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Project Impact
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {risk.impact}
                  </p>
                </div>

                <div className="rounded-lg bg-blue-50/50 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900 p-3.5">
                  <p className="text-xs font-semibold text-blue-800 dark:text-blue-300 mb-1 flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
                    Suggested Resolution
                  </p>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {risk.suggestedResolution}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
