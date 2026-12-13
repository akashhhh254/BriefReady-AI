import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";
import { useBrief } from "../context/BriefContext";
import {
  CategoryBadge,
  ConfidenceText,
  EvidenceVerificationLabel,
  PriorityBadge,
  RiskLevelBadge,
} from "../components/StatusIndicators";
import type { RequirementCategory } from "../shared/types";

type FilterTab = "all" | RequirementCategory;

export function AnalysisDashboardPage() {
  const { analysis } = useBrief();
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");

  if (!analysis) return null;

  const confirmed = analysis.requirements.filter((r) => r.category === "confirmed");
  const unclear = analysis.requirements.filter((r) => r.category === "unclear");
  const missing = analysis.requirements.filter((r) => r.category === "missing");
  const totalCount = analysis.requirements.length;

  const showConfirmed = activeFilter === "all" || activeFilter === "confirmed";
  const showUnclear = activeFilter === "all" || activeFilter === "unclear";
  const showMissing = activeFilter === "all" || activeFilter === "missing";

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            Requirement Classification
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Every requirement shows classification, description, original evidence,
            confidence, risk level, priority, and explanation.
          </p>
        </div>

        <Link
          to="/workspace/evidence"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start"
        >
          <span>Inspect Evidence Ledger</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter requirements by category"
          className="inline-flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg"
        >
          {(
            [
              { id: "all", label: `All (${totalCount})` },
              { id: "confirmed", label: `Confirmed (${confirmed.length})` },
              { id: "unclear", label: `Unclear (${unclear.length})` },
              { id: "missing", label: `Missing (${missing.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeFilter === tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                activeFilter === tab.id
                  ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* A. Confirmed Requirements */}
      {showConfirmed && (
        <section aria-labelledby="confirmed-heading" className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <CheckCircle2
                className="w-5 h-5 text-emerald-700 dark:text-emerald-400"
                aria-hidden="true"
              />
              <h2
                id="confirmed-heading"
                className="text-lg font-display font-bold text-slate-900 dark:text-white"
              >
                Confirmed Requirements
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {confirmed.length} verified item{confirmed.length === 1 ? "" : "s"}
            </span>
          </div>

          {confirmed.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-sm text-slate-600 dark:text-slate-400">
              No explicitly confirmed requirements with verifiable evidence were found in the
              client&apos;s request.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {confirmed.map((req) => (
                <article
                  key={req.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                        {req.name}
                      </h3>
                      <CategoryBadge category="confirmed" />
                    </div>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {req.description}
                    </p>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      <strong className="font-medium text-slate-700 dark:text-slate-300">
                        Explanation:
                      </strong>{" "}
                      {req.reason}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                        Original Evidence
                      </p>
                      <blockquote className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                        “{req.evidence}”
                      </blockquote>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-3">
                        <ConfidenceText confidence={req.confidence} />
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <RiskLevelBadge risk={req.riskLevel} />
                      </div>
                      <EvidenceVerificationLabel verified={req.evidenceVerified} />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* B. Unclear Requirements */}
      {showUnclear && (
        <section aria-labelledby="unclear-heading" className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <AlertTriangle
                className="w-5 h-5 text-amber-700 dark:text-amber-400"
                aria-hidden="true"
              />
              <h2
                id="unclear-heading"
                className="text-lg font-display font-bold text-slate-900 dark:text-white"
              >
                Unclear &amp; Conflicting Requirements
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {unclear.length} item{unclear.length === 1 ? "" : "s"} to clarify
            </span>
          </div>

          {unclear.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-sm text-slate-600 dark:text-slate-400">
              No vague, subjective, or conflicting statements were flagged.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {unclear.map((req) => (
                <article
                  key={req.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                        {req.name}
                      </h3>
                      <CategoryBadge category="unclear" />
                    </div>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {req.description}
                    </p>
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      <strong className="font-medium text-slate-700 dark:text-slate-200">
                        Why it is unclear:
                      </strong>{" "}
                      {req.reason}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                    {req.evidence ? (
                      <div>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                          Original Evidence
                        </p>
                        <blockquote className="rounded-lg bg-amber-50/50 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800 px-3 py-2 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                          “{req.evidence}”
                        </blockquote>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        No verbatim source quote verified for this item.
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <ConfidenceText confidence={req.confidence} />
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <RiskLevelBadge risk={req.riskLevel} />
                      </div>
                      <PriorityBadge priority={req.priority} />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* C. Missing Requirements */}
      {showMissing && (
        <section aria-labelledby="missing-heading" className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <AlertCircle
                className="w-5 h-5 text-rose-700 dark:text-rose-400"
                aria-hidden="true"
              />
              <h2
                id="missing-heading"
                className="text-lg font-display font-bold text-slate-900 dark:text-white"
              >
                Missing Requirements
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {missing.length} gap{missing.length === 1 ? "" : "s"} identified
            </span>
          </div>

          {missing.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-sm text-slate-600 dark:text-slate-400">
              No critical missing specifications were detected.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {missing.map((req) => (
                <article
                  key={req.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                        {req.name}
                      </h3>
                      <CategoryBadge category="missing" />
                    </div>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {req.description}
                    </p>
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      <strong className="font-medium text-slate-700 dark:text-slate-200">
                        Why it is needed:
                      </strong>{" "}
                      {req.reason}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        Not mentioned in request
                      </span>
                      <span className="text-slate-300 dark:text-slate-700">·</span>
                      <RiskLevelBadge risk={req.riskLevel} />
                    </div>
                    <PriorityBadge priority={req.priority} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
