import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, AlertTriangle, AlertCircle } from "lucide-react";
import { useBrief } from "../context/BriefContext";
import {
  CategoryBadge,
  ConfidenceText,
  EvidenceVerificationLabel,
  PriorityBadge,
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
      {/* Top Project Summary Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="max-w-3xl">
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900">
              {analysis.projectTitle}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              {analysis.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/workspace/evidence"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <span>Inspect Evidence</span>
            </Link>
            <Link
              to="/workspace/questions"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
            >
              <span>Review Questions ({analysis.clientQuestions.length})</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* 4-column Summary Metric Strip */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-slate-50/50">
          <div className="p-4">
            <p className="text-xs font-medium text-slate-500">Total Requirements</p>
            <p className="mt-1 text-2xl font-display font-bold text-slate-900 tabular-nums">
              {totalCount}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs font-medium text-emerald-700">Confirmed</p>
            <p className="mt-1 text-2xl font-display font-bold text-emerald-700 tabular-nums">
              {confirmed.length}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs font-medium text-amber-800">Unclear</p>
            <p className="mt-1 text-2xl font-display font-bold text-amber-700 tabular-nums">
              {unclear.length}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs font-medium text-rose-700">Missing</p>
            <p className="mt-1 text-2xl font-display font-bold text-rose-700 tabular-nums">
              {missing.length}
            </p>
          </div>
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter requirements by category"
          className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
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
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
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
              <CheckCircle2 className="w-5 h-5 text-emerald-700" aria-hidden="true" />
              <h2 id="confirmed-heading" className="text-lg font-display font-bold text-slate-900">
                Confirmed Requirements
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {confirmed.length} verified item{confirmed.length === 1 ? "" : "s"}
            </span>
          </div>

          {confirmed.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              No explicitly confirmed requirements with verifiable evidence were found in the
              client&apos;s request. Review the Unclear and Missing sections below to clarify
              initial scope.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {confirmed.map((req) => (
                <article
                  key={req.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-semibold text-slate-900">{req.name}</h3>
                      <CategoryBadge category="confirmed" />
                    </div>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {req.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <div>
                      <p className="text-xs font-medium text-slate-500 mb-1">
                        Original Evidence Sentence
                      </p>
                      <blockquote className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-800 leading-relaxed">
                        “{req.evidence}”
                      </blockquote>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-xs">
                      <ConfidenceText confidence={req.confidence} />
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
              <AlertTriangle className="w-5 h-5 text-amber-700" aria-hidden="true" />
              <h2 id="unclear-heading" className="text-lg font-display font-bold text-slate-900">
                Unclear &amp; Conflicting Requirements
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {unclear.length} item{unclear.length === 1 ? "" : "s"} to clarify
            </span>
          </div>

          {unclear.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              No vague, subjective, or conflicting statements were flagged in the request.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {unclear.map((req) => (
                <article
                  key={req.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-semibold text-slate-900">{req.name}</h3>
                      <CategoryBadge category="unclear" />
                    </div>

                    <div className="mt-2.5">
                      <p className="text-xs font-medium text-slate-500">Why it is unclear</p>
                      <p className="mt-1 text-sm text-slate-700 leading-relaxed">{req.reason}</p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    {req.evidence ? (
                      <div>
                        <p className="text-xs font-medium text-slate-500 mb-1">
                          Original Evidence Sentence
                        </p>
                        <blockquote className="rounded-lg bg-amber-50/50 border border-amber-200/70 px-3 py-2 text-xs text-slate-800 leading-relaxed">
                          “{req.evidence}”
                        </blockquote>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        No verbatim source quote verified for this item.
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <ConfidenceText confidence={req.confidence} />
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
              <AlertCircle className="w-5 h-5 text-rose-700" aria-hidden="true" />
              <h2 id="missing-heading" className="text-lg font-display font-bold text-slate-900">
                Missing Requirements
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {missing.length} gap{missing.length === 1 ? "" : "s"} identified
            </span>
          </div>

          {missing.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              No critical missing specifications were detected.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {missing.map((req) => (
                <article
                  key={req.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-semibold text-slate-900">{req.name}</h3>
                      <CategoryBadge category="missing" />
                    </div>

                    <div className="mt-2.5">
                      <p className="text-xs font-medium text-slate-500">Why it is needed</p>
                      <p className="mt-1 text-sm text-slate-700 leading-relaxed">{req.reason}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">Not mentioned in request</span>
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
