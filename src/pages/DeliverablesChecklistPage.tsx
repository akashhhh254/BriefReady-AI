import React, { useState } from "react";
import { CheckSquare, Plus, Square, Trash2 } from "lucide-react";
import { useBrief } from "../context/BriefContext";

export function DeliverablesChecklistPage() {
  const { analysis, toggleDeliverable, addCustomDeliverable, removeCustomDeliverable } =
    useBrief();

  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  if (!analysis) return null;

  const deliverables = analysis.deliverables;
  const total = deliverables.length;
  const completedCount = deliverables.filter((d) => d.completed).length;
  const pendingCount = total - completedCount;
  const percentage = total === 0 ? 0 : Math.round((completedCount / total) * 100);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!newName.trim()) {
      setFormError("Enter a deliverable title before adding.");
      return;
    }
    addCustomDeliverable(newName, newDesc);
    setNewName("");
    setNewDesc("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900">
          Deliverables Checklist
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Track expected project deliverables and add custom scope items. Changes sync
          automatically to your Final Project Brief.
        </p>
      </div>

      {/* Progress Summary Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Completion Progress</p>
            <p className="mt-1 text-3xl font-display font-bold text-slate-900 tabular-nums">
              {percentage}%
            </p>
          </div>

          <div className="flex items-center gap-6 text-sm">
            <div>
              <p className="text-xs text-slate-500">Completed</p>
              <p className="font-display font-bold text-emerald-700 text-lg tabular-nums">
                {completedCount}
              </p>
            </div>
            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <p className="text-xs text-slate-500">Pending</p>
              <p className="font-display font-bold text-slate-900 text-lg tabular-nums">
                {pendingCount}
              </p>
            </div>
            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <p className="text-xs text-slate-500">Total Tasks</p>
              <p className="font-display font-bold text-slate-900 text-lg tabular-nums">
                {total}
              </p>
            </div>
          </div>
        </div>

        <div
          className="mt-4 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full bg-blue-700 transition-all duration-200"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </section>

      {/* Interactive Checklist */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {deliverables.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No deliverables listed yet. Add a custom deliverable below.
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {deliverables.map((item) => (
              <li
                key={item.id}
                className={`p-4 sm:p-5 flex items-start justify-between gap-4 transition-colors ${
                  item.completed ? "bg-slate-50/70" : "hover:bg-slate-50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleDeliverable(item.id)}
                  className="flex items-start gap-3.5 text-left flex-1 min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                >
                  {item.completed ? (
                    <CheckSquare
                      className="w-5 h-5 text-blue-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <Square
                      className="w-5 h-5 text-slate-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm sm:text-base font-semibold ${
                          item.completed ? "line-through text-slate-400" : "text-slate-900"
                        }`}
                      >
                        {item.name}
                      </span>
                      {item.isCustom && (
                        <span className="text-xs font-medium text-blue-700">
                          · Custom item
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-1 text-xs sm:text-sm leading-relaxed ${
                        item.completed ? "text-slate-400" : "text-slate-600"
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>
                </button>

                {item.isCustom && (
                  <button
                    type="button"
                    onClick={() => removeCustomDeliverable(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-md transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Remove</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Add Custom Deliverable */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-display font-semibold text-slate-900">
          Add Custom Deliverable
        </h2>
        <form onSubmit={handleAdd} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="custom-del-name"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Deliverable Title
              </label>
              <input
                id="custom-del-name"
                type="text"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="e.g., Size guide modal & lookbook template"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="custom-del-desc"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Description (Optional)
              </label>
              <input
                id="custom-del-desc"
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="e.g., Responsive sizing chart for tops and outerwear"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {formError && <p className="text-xs font-medium text-rose-700">{formError}</p>}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Deliverable</span>
          </button>
        </form>
      </section>
    </div>
  );
}
