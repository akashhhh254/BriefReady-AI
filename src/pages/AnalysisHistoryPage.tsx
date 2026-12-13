import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, History, Plus, Search, Trash2 } from "lucide-react";
import { useBrief } from "../context/BriefContext";

export function AnalysisHistoryPage() {
  const navigate = useNavigate();
  const {
    history,
    activeId,
    selectHistoryAnalysis,
    deleteHistoryAnalysis,
    clearSession,
  } = useBrief();
  const [query, setQuery] = useState("");

  const filtered = history.filter((entry) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      (entry.editedBrief.projectTitle || entry.analysis.projectTitle)
        .toLowerCase()
        .includes(q) || entry.analysis.originalInput.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900">
            Analysis History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Switch between analyses created in your current browser session. Data is temporary
            and never stored permanently.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/workspace/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Analysis</span>
          </Link>
          {history.length > 0 && (
            <button
              type="button"
              onClick={clearSession}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear All History</span>
            </button>
          )}
        </div>
      </div>

      {history.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700">
            <History className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-display font-bold text-slate-900">
            No Session Analyses Yet
          </h2>
          <p className="max-w-md mx-auto text-sm text-slate-600">
            Run a new project brief analysis or load the sample project to see your session
            history listed here.
          </p>
          <Link
            to="/workspace/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
          >
            <span>Start Your First Analysis</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <>
          {/* Search Bar */}
          <div className="relative max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search session analyses by title or client text..."
              aria-label="Search session history"
              className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filtered.map((entry) => {
              const isCurrent = entry.analysis.id === activeId;
              const confirmed = entry.analysis.requirements.filter(
                (r) => r.category === "confirmed"
              ).length;
              const unclear = entry.analysis.requirements.filter(
                (r) => r.category === "unclear"
              ).length;
              const missing = entry.analysis.requirements.filter(
                (r) => r.category === "missing"
              ).length;

              return (
                <article
                  key={entry.analysis.id}
                  className={`rounded-xl border bg-white p-5 sm:p-6 transition-colors ${
                    isCurrent
                      ? "border-blue-300 ring-1 ring-blue-100"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-lg font-display font-bold text-slate-900">
                          {entry.editedBrief.projectTitle || entry.analysis.projectTitle}
                        </h2>
                        {isCurrent && (
                          <span className="px-2 py-0.5 rounded text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                            Active Brief
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600">
                          {entry.analysis.mode === "demo" ? "Demo Mode" : "Live AI"}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">
                        “{entry.analysis.originalInput}”
                      </p>
                      <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 tabular-nums">
                        <span className="font-semibold text-blue-700">
                          Health {entry.analysis.healthScore.score}/100
                        </span>
                        <span>·</span>
                        <span className="text-emerald-700 font-medium">
                          {confirmed} Confirmed
                        </span>
                        <span>·</span>
                        <span className="text-amber-700 font-medium">
                          {unclear} Unclear
                        </span>
                        <span>·</span>
                        <span className="text-rose-700 font-medium">
                          {missing} Missing
                        </span>
                        <span>·</span>
                        <span>{entry.analysis.complexity.level} Complexity</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-start">
                      <button
                        type="button"
                        onClick={() => {
                          selectHistoryAnalysis(entry.analysis.id);
                          navigate("/workspace/overview");
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <span>Open in Workspace</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteHistoryAnalysis(entry.analysis.id)}
                        aria-label={`Delete ${entry.analysis.projectTitle}`}
                        className="p-2 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
