import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileDown,
  Gauge,
  Info,
  Layers,
  ShieldAlert,
} from "lucide-react";
import { useBrief } from "../context/BriefContext";
import { AnimatedCounter, AnimatedHealthRing } from "../components/MotionPrimitives";
import { CategoryBadge, PriorityBadge } from "../components/StatusIndicators";
import type { RiskLevel } from "../shared/types";

export function OverviewDashboardPage() {
  const { analysis, editedBrief, downloadPdfReport, isExportingPdf } = useBrief();
  const prefersReduced = useReducedMotion();
  const [matrixFilter, setMatrixFilter] = useState<"all" | RiskLevel>("all");

  if (!analysis || !editedBrief) return null;

  const confirmed = analysis.requirements.filter((r) => r.category === "confirmed");
  const unclear = analysis.requirements.filter((r) => r.category === "unclear");
  const missing = analysis.requirements.filter((r) => r.category === "missing");
  const total = analysis.requirements.length;
  const pct = (n: number) => (total === 0 ? 0 : Math.round((n / total) * 100));

  const prioritizedGaps = analysis.requirements.filter(
    (r) => r.priority === "high" || r.priority === "medium" || r.priority === "low"
  );

  const highReqs = prioritizedGaps.filter((r) => r.priority === "high");
  const medReqs = prioritizedGaps.filter((r) => r.priority === "medium");
  const lowReqs = prioritizedGaps.filter((r) => r.priority === "low");

  const matrixGroups: Array<{
    level: RiskLevel;
    label: string;
    items: typeof prioritizedGaps;
    accent: string;
  }> = [
    {
      level: "high",
      label: "High Priority",
      items: highReqs,
      accent: "text-rose-700 dark:text-rose-400",
    },
    {
      level: "medium",
      label: "Medium Priority",
      items: medReqs,
      accent: "text-amber-800 dark:text-amber-400",
    },
    {
      level: "low",
      label: "Low Priority",
      items: lowReqs,
      accent: "text-slate-700 dark:text-slate-300",
    },
  ];

  const visibleGroups =
    matrixFilter === "all"
      ? matrixGroups
      : matrixGroups.filter((g) => g.level === matrixFilter);

  return (
    <div className="space-y-6">
      {/* Header Card + 5 Top Summary Cards */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="max-w-3xl">
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
              {editedBrief.projectTitle || analysis.projectTitle}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {analysis.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/workspace/requirements"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
            >
              <span>Explore Requirements</span>
            </Link>
            <button
              type="button"
              onClick={downloadPdfReport}
              disabled={isExportingPdf}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isExportingPdf ? "Generating PDF..." : "Download PDF Report"}</span>
            </button>
          </div>
        </div>

        {/* 5 Top Summary Cards */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Requirements
            </p>
            <p className="mt-1 text-2xl font-display font-bold text-slate-900 dark:text-white">
              <AnimatedCounter value={total} />
            </p>
          </div>

          <div className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/30 p-4">
            <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
              Confirmed
            </p>
            <p className="mt-1 text-2xl font-display font-bold text-emerald-700 dark:text-emerald-400">
              <AnimatedCounter value={confirmed.length} />
            </p>
          </div>

          <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/60 dark:bg-amber-950/30 p-4">
            <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
              Unclear
            </p>
            <p className="mt-1 text-2xl font-display font-bold text-amber-700 dark:text-amber-400">
              <AnimatedCounter value={unclear.length} />
            </p>
          </div>

          <div className="rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/30 p-4">
            <p className="text-xs font-medium text-rose-800 dark:text-rose-300">
              Missing
            </p>
            <p className="mt-1 text-2xl font-display font-bold text-rose-700 dark:text-rose-400">
              <AnimatedCounter value={missing.length} />
            </p>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/30 p-4">
            <p className="text-xs font-medium text-blue-800 dark:text-blue-300">
              Project Health Score
            </p>
            <p className="mt-1 text-2xl font-display font-bold text-blue-700 dark:text-blue-400">
              <AnimatedCounter value={analysis.healthScore.score} suffix="/100" />
            </p>
          </div>
        </div>
      </section>

      {/* Project Health Score & 6-Dimension Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Gauge className="w-4 h-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
                Project Health Score
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <AnimatedHealthRing score={analysis.healthScore.score} />

              <div className="space-y-2 flex-1">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
                  {analysis.healthScore.interpretation}
                </p>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 px-3 py-2 flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <Info className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{analysis.healthScore.disclaimer}</span>
                </div>
              </div>
            </div>

            {/* 6 Dimensions */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-slate-100 dark:border-slate-800">
              {analysis.healthScore.dimensions.map((dim) => {
                const barColor =
                  dim.status === "strong"
                    ? "bg-emerald-600 dark:bg-emerald-500"
                    : dim.status === "moderate"
                      ? "bg-amber-500 dark:bg-amber-400"
                      : "bg-rose-600 dark:bg-rose-500";
                return (
                  <div key={dim.label}>
                    <div className="flex items-center justify-between text-xs font-medium mb-1">
                      <span className="text-slate-800 dark:text-slate-200">{dim.label}</span>
                      <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        {dim.score}/100
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <motion.div
                        initial={prefersReduced ? { width: `${dim.score}%` } : { width: 0 }}
                        animate={{ width: `${Math.max(2, dim.score)}%` }}
                        transition={{ duration: prefersReduced ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
                        className={`h-full rounded-full ${barColor}`}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                      {dim.note}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {analysis.healthScore.areasForImprovement.length > 0 && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Areas Requiring Improvement
              </p>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                {analysis.healthScore.areasForImprovement.map((area, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-blue-700 dark:text-blue-400 font-bold">·</span>
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Column: Requirement Coverage + Project Complexity */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Requirement Coverage Chart */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
              Requirement Coverage
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Distribution derived directly from extracted and verified requirements.
            </p>

            {/* Stacked Progress Bar */}
            <div className="mt-4 h-3.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
              {confirmed.length > 0 && (
                <div
                  style={{ width: `${pct(confirmed.length)}%` }}
                  className="bg-emerald-600 dark:bg-emerald-500 h-full"
                  title={`Confirmed: ${confirmed.length}`}
                />
              )}
              {unclear.length > 0 && (
                <div
                  style={{ width: `${pct(unclear.length)}%` }}
                  className="bg-amber-500 dark:bg-amber-400 h-full"
                  title={`Unclear: ${unclear.length}`}
                />
              )}
              {missing.length > 0 && (
                <div
                  style={{ width: `${pct(missing.length)}%` }}
                  className="bg-rose-600 dark:bg-rose-500 h-full"
                  title={`Missing: ${missing.length}`}
                />
              )}
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  Confirmed Requirements
                </span>
                <span className="font-mono font-semibold tabular-nums">
                  {confirmed.length} ({pct(confirmed.length)}%)
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  Unclear / Conflicting
                </span>
                <span className="font-mono font-semibold tabular-nums">
                  {unclear.length} ({pct(unclear.length)}%)
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
                  <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                  Missing Specifications
                </span>
                <span className="font-mono font-semibold tabular-nums">
                  {missing.length} ({pct(missing.length)}%)
                </span>
              </div>
            </div>
          </div>

          {/* Project Complexity Indicator */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex-1">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
                  Project Complexity
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                {analysis.complexity.level}
              </span>
            </div>

            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {analysis.complexity.summary}
            </p>

            <ul className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              {analysis.complexity.factors.map((factor, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-mono text-blue-700 dark:text-blue-400 font-semibold">
                    {String(idx + 1).padStart(2, "0")}.
                  </span>
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Interactive Priority Matrix */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
                Risk-Priority Matrix
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Unclear and missing requirements grouped by urgency for estimation and scoping.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start">
            {(
              [
                { id: "all", label: `All (${prioritizedGaps.length})` },
                { id: "high", label: `High (${highReqs.length})` },
                { id: "medium", label: `Medium (${medReqs.length})` },
                { id: "low", label: `Low (${lowReqs.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMatrixFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer tabular-nums ${
                  matrixFilter === tab.id
                    ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`grid grid-cols-1 ${
            visibleGroups.length === 1 ? "md:grid-cols-1" : "md:grid-cols-3"
          } gap-5`}
        >
          {visibleGroups.map((group) => (
            <div
              key={group.level}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                <span className={`text-xs font-semibold ${group.accent}`}>
                  {group.label}
                </span>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {group.items.length}
                </span>
              </div>

              {group.items.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                  No {group.level}-priority gaps detected.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {group.items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">
                          {item.name}
                        </p>
                        <CategoryBadge category={item.category} />
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-snug">
                        {item.reason}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <PriorityBadge priority="high" />
            <span>Address high-priority items before sending a fixed-price quote.</span>
          </div>
          <Link
            to="/workspace/questions"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
          >
            <span>Open Client Clarification Questions</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
