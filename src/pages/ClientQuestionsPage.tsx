import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useBrief } from "../context/BriefContext";
import { PriorityBadge } from "../components/StatusIndicators";
import type { QuestionPriority } from "../shared/types";

type PriorityFilter = "all" | QuestionPriority;

export function ClientQuestionsPage() {
  const { analysis } = useBrief();
  const [filter, setFilter] = useState<PriorityFilter>("all");
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!analysis) return null;

  const priorityOrder: Record<QuestionPriority, number> = {
    high: 0,
    medium: 1,
    low: 2,
  };

  const sortedQuestions = [...analysis.clientQuestions].sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
  );

  const visibleQuestions =
    filter === "all"
      ? sortedQuestions
      : sortedQuestions.filter((q) => q.priority === filter);

  const highCount = sortedQuestions.filter((q) => q.priority === "high").length;
  const mediumCount = sortedQuestions.filter((q) => q.priority === "medium").length;
  const lowCount = sortedQuestions.filter((q) => q.priority === "low").length;

  const handleCopyAll = async () => {
    const text = visibleQuestions
      .map(
        (q, i) =>
          `${i + 1}. [${q.priority.toUpperCase()} PRIORITY] ${q.question}\n   Related: ${q.relatedRequirement}\n   Why asked: ${q.reason}`
      )
      .join("\n\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleCopySingle = async (id: string, questionText: string) => {
    try {
      await navigator.clipboard.writeText(questionText);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900">
            Smart Client Clarification Questions
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Ranked by risk impact on estimation, technical architecture, and delivery.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyAll}
          disabled={visibleQuestions.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
        >
          {copiedAll ? (
            <>
              <Check className="w-4 h-4 text-emerald-300" aria-hidden="true" />
              <span>Copied All Questions</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" aria-hidden="true" />
              <span>Copy All Questions</span>
            </>
          )}
        </button>
      </div>

      {/* Priority Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(
            [
              { id: "all", label: `All (${sortedQuestions.length})` },
              { id: "high", label: `High (${highCount})` },
              { id: "medium", label: `Medium (${mediumCount})` },
              { id: "low", label: `Low (${lowCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer tabular-nums ${
                filter === tab.id
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Questions List */}
      {visibleQuestions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          No clarification questions match the selected priority filter.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleQuestions.map((q, index) => (
            <article
              key={q.id}
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 transition-colors hover:border-slate-300"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className="font-mono text-sm font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-md px-2 py-0.5 tabular-nums shrink-0 mt-0.5">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-base sm:text-lg font-semibold text-slate-900 leading-snug">
                      {q.question}
                    </h2>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span>
                        Related requirement:{" "}
                        <strong className="font-medium text-slate-700">
                          {q.relatedRequirement}
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-start">
                  <PriorityBadge priority={q.priority} />
                  <button
                    type="button"
                    onClick={() => handleCopySingle(q.id, q.question)}
                    title="Copy question"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors cursor-pointer"
                  >
                    {copiedId === q.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 pl-0 sm:pl-11">
                <p className="text-xs font-medium text-slate-500">Reason for asking</p>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">{q.reason}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
