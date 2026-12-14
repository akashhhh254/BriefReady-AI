import React, { useState } from "react";
import {
  Check,
  Copy,
  Edit3,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { useBrief } from "../context/BriefContext";
import { PriorityBadge } from "../components/StatusIndicators";
import type { ClientQuestion, QuestionPriority } from "../shared/types";

type PriorityFilter = "all" | QuestionPriority;

export function ClientQuestionsPage() {
  const {
    analysis,
    isAnalyzing,
    updateQuestion,
    addCustomQuestion,
    deleteQuestion,
    reanalyzeWithAnswers,
    showToast,
  } = useBrief();

  const [filter, setFilter] = useState<PriorityFilter>("all");
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{
    question: string;
    relatedRequirement: string;
    reason: string;
    priority: QuestionPriority;
  }>({
    question: "",
    relatedRequirement: "",
    reason: "",
    priority: "medium",
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [newQuestion, setNewQuestion] = useState("");
  const [newRelated, setNewRelated] = useState("");
  const [newReason, setNewReason] = useState("");
  const [newPriority, setNewPriority] = useState<QuestionPriority>("medium");
  const [addError, setAddError] = useState<string | null>(null);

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
  const answeredCount = sortedQuestions.filter((q) => (q.answer ?? "").trim().length > 0).length;

  const startEditing = (q: ClientQuestion) => {
    setEditingId(q.id);
    setEditForm({
      question: q.question,
      relatedRequirement: q.relatedRequirement,
      reason: q.reason,
      priority: q.priority,
    });
  };

  const saveEdit = (id: string) => {
    if (!editForm.question.trim()) return;
    updateQuestion(id, {
      question: editForm.question.trim(),
      relatedRequirement: editForm.relatedRequirement.trim() || "General Scope",
      reason: editForm.reason.trim() || "Clarification needed.",
      priority: editForm.priority,
    });
    setEditingId(null);
    showToast("Question updated.", "success");
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    if (!newQuestion.trim()) {
      setAddError("Please enter a question before adding.");
      return;
    }
    addCustomQuestion(newQuestion, newRelated, newReason, newPriority);
    setNewQuestion("");
    setNewRelated("");
    setNewReason("");
    setNewPriority("medium");
    setShowAddForm(false);
  };

  const handleCopyAll = async () => {
    const text = visibleQuestions
      .map((q, i) => {
        const answerLine = q.answer?.trim() ? `\n   Client Answer: ${q.answer.trim()}` : "";
        return `${i + 1}. [${q.priority.toUpperCase()} PRIORITY] ${q.question}\n   Related: ${q.relatedRequirement}\n   Why asked: ${q.reason}${answerLine}`;
      })
      .join("\n\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopiedAll(true);
      showToast("All visible questions copied to clipboard.", "success");
      setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleCopySingle = async (id: string, questionText: string) => {
    try {
      await navigator.clipboard.writeText(questionText);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900">
            Interactive Client Questionnaire
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Record client answers below and click Apply Answers &amp; Re-Analyze to update
            confirmed requirements, Health Score, risks, and the final brief.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Question</span>
          </button>

          <button
            type="button"
            onClick={handleCopyAll}
            disabled={visibleQuestions.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            {copiedAll ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                <span>Copied All</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy All Questions</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void reanalyzeWithAnswers()}
            disabled={isAnalyzing || answeredCount === 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            {isAnalyzing ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              Apply Answers &amp; Re-Analyze ({answeredCount})
            </span>
          </button>
        </div>
      </div>

      {/* Add Custom Question Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="rounded-xl border border-blue-200 bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-display font-bold text-slate-900">
              Add Custom Clarification Question
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Question Text
              </label>
              <input
                type="text"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="e.g., Will you need multi-currency checkout at launch?"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Priority
              </label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as QuestionPriority)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Related Requirement
              </label>
              <input
                type="text"
                value={newRelated}
                onChange={(e) => setNewRelated(e.target.value)}
                placeholder="e.g., Payment & Checkout"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Reason for Asking
              </label>
              <input
                type="text"
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                placeholder="e.g., Impacts Stripe tax and currency configuration."
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {addError && <p className="text-xs font-medium text-rose-700">{addError}</p>}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Save Question</span>
          </button>
        </form>
      )}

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

        <span className="text-xs font-mono text-slate-500 tabular-nums">
          {answeredCount} of {sortedQuestions.length} answered
        </span>
      </div>

      {/* Questions List */}
      {visibleQuestions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          No clarification questions match the selected filter.
        </div>
      ) : (
        <div className="space-y-4">
          {visibleQuestions.map((q, index) => {
            const isEditing = editingId === q.id;
            const answerType = q.suggestedAnswerType || "text";
            const options = q.answerOptions || [];
            const currentAns = q.answer || "";

            return (
              <article
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-500 mb-1">
                          Question
                        </label>
                        <input
                          type="text"
                          value={editForm.question}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, question: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">
                          Priority
                        </label>
                        <select
                          value={editForm.priority}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              priority: e.target.value as QuestionPriority,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                        >
                          <option value="high">High</option>
                          <option value="medium">Medium</option>
                          <option value="low">Low</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">
                          Related Requirement
                        </label>
                        <input
                          type="text"
                          value={editForm.relatedRequirement}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              relatedRequirement: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">
                          Reason for Asking
                        </label>
                        <input
                          type="text"
                          value={editForm.reason}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, reason: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => saveEdit(q.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Save</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:underline cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <span className="font-mono text-sm font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-md px-2 py-0.5 tabular-nums shrink-0 mt-0.5">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <h2 className="text-base sm:text-lg font-semibold text-slate-900 leading-snug">
                            {q.question}
                          </h2>
                          <p className="mt-1.5 text-xs text-slate-500">
                            Related requirement:{" "}
                            <strong className="font-medium text-slate-700">
                              {q.relatedRequirement}
                            </strong>
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0 self-start">
                        <PriorityBadge priority={q.priority} />
                        <button
                          type="button"
                          onClick={() => startEditing(q)}
                          aria-label={`Edit question ${index + 1}`}
                          className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopySingle(q.id, q.question)}
                          aria-label={`Copy question ${index + 1}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-50 border border-slate-200 rounded-md cursor-pointer"
                        >
                          {copiedId === q.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedId === q.id ? "Copied" : "Copy"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteQuestion(q.id)}
                          aria-label={`Delete question ${index + 1}`}
                          className="p-1.5 text-slate-400 hover:text-rose-700 rounded-md hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 sm:pl-11 space-y-3">
                      <div>
                        <p className="text-xs font-medium text-slate-500">Reason for asking</p>
                        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                          {q.reason}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor={`answer-${q.id}`}
                          className="block text-xs font-medium text-slate-500"
                        >
                          Client Answer (Recorded separately from original request)
                        </label>

                        {answerType === "select" && options.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {options.map((opt) => {
                              const selected = currentAns === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() =>
                                    updateQuestion(q.id, { answer: selected ? "" : opt })
                                  }
                                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                    selected
                                      ? "bg-blue-700 text-white border-blue-700"
                                      : "bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300"
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        <input
                          id={`answer-${q.id}`}
                          type={
                            answerType === "date"
                              ? "date"
                              : answerType === "number"
                                ? "number"
                                : "text"
                          }
                          value={currentAns}
                          onChange={(e) =>
                            updateQuestion(q.id, { answer: e.target.value })
                          }
                          placeholder={
                            answerType === "number"
                              ? "Enter quantity (e.g., 150)..."
                              : answerType === "select"
                                ? "Select an option above or type a custom client answer..."
                                : "Record the client's response..."
                          }
                          className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
