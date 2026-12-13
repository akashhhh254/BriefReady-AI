import { Link } from "react-router-dom";
import { ArrowRight, Info, Lightbulb } from "lucide-react";
import { useBrief } from "../context/BriefContext";
import { PriorityBadge } from "../components/StatusIndicators";

export function RecommendationsPage() {
  const { analysis } = useBrief();

  if (!analysis) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900">
            AI Recommendations
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Actionable discovery steps derived from missing and ambiguous requirements.
          </p>
        </div>

        <Link
          to="/workspace/questions"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start"
        >
          <span>Review Client Questions</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-50/70 px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-blue-950">
        <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          <strong>Advisory Notice:</strong> These recommendations are suggested next steps for
          client discovery and estimation—they are not confirmed requirements from the
          client&apos;s request.
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {analysis.recommendations.map((rec, index) => (
          <article
            key={rec.id}
            className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded px-2 py-0.5 tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h2 className="text-base font-display font-bold text-slate-900">
                    {rec.title}
                  </h2>
                </div>
                <PriorityBadge priority={rec.priority} />
              </div>

              <div className="mt-4 flex items-start gap-2.5">
                <Lightbulb
                  className="w-4 h-4 text-amber-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-slate-800 leading-relaxed">
                  {rec.action}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-500">Why this matters</p>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {rec.rationale}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
