import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CheckSquare, Edit3, Plus, Save, Square, Trash2 } from "lucide-react";
import { useBrief } from "../context/BriefContext";
import { AnimatedCounter } from "../components/MotionPrimitives";
import type { DeliverableItem } from "../shared/types";

type DeliverableFilter = "all" | "pending" | "completed";

export function DeliverablesChecklistPage() {
  const {
    analysis,
    toggleDeliverable,
    updateDeliverable,
    addCustomDeliverable,
    removeDeliverable,
  } = useBrief();
  const prefersReduced = useReducedMotion();

  const [filter, setFilter] = useState<DeliverableFilter>("all");
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  if (!analysis) return null;

  const deliverables = analysis.deliverables;
  const total = deliverables.length;
  const completedCount = deliverables.filter((d) => d.completed).length;
  const pendingCount = total - completedCount;
  const percentage = total === 0 ? 0 : Math.round((completedCount / total) * 100);

  const visibleDeliverables =
    filter === "all"
      ? deliverables
      : filter === "completed"
        ? deliverables.filter((d) => d.completed)
        : deliverables.filter((d) => !d.completed);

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

  const startEdit = (item: DeliverableItem) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditDesc(item.description);
  };

  const saveEdit = (id: string) => {
    if (!editName.trim()) return;
    updateDeliverable(id, editName, editDesc);
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
          Deliverables Checklist
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Mark tasks complete, edit descriptions, add custom items, and filter progress.
          Changes sync automatically to your Final Brief and PDF export.
        </p>
      </div>

      {/* Progress Summary Card */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Completion Progress
            </p>
            <p className="mt-1 text-3xl font-display font-bold text-slate-900 dark:text-white">
              <AnimatedCounter value={percentage} suffix="%" />
            </p>
          </div>

          <div className="flex items-center gap-6 text-sm">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Completed</p>
              <p className="font-display font-bold text-emerald-700 dark:text-emerald-400 text-lg tabular-nums">
                {completedCount}
              </p>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Pending</p>
              <p className="font-display font-bold text-slate-900 dark:text-white text-lg tabular-nums">
                {pendingCount}
              </p>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Tasks</p>
              <p className="font-display font-bold text-slate-900 dark:text-white text-lg tabular-nums">
                {total}
              </p>
            </div>
          </div>
        </div>

        <div
          className="mt-4 h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <motion.div
            initial={false}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: prefersReduced ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="h-full bg-blue-700 dark:bg-blue-500 rounded-full"
          />
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
        {(
          [
            { id: "all", label: `All (${total})` },
            { id: "pending", label: `Pending (${pendingCount})` },
            { id: "completed", label: `Completed (${completedCount})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer tabular-nums ${
              filter === tab.id
                ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Checklist */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {visibleDeliverables.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600 dark:text-slate-400">
            No deliverables match the selected filter.
          </div>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {visibleDeliverables.map((item) => {
              const isEditing = editingId === item.id;
              return (
                <li
                  key={item.id}
                  className={`p-4 sm:p-5 transition-colors ${
                    item.completed
                      ? "bg-slate-50/70 dark:bg-slate-950/40"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Deliverable title"
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                        />
                        <input
                          type="text"
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          placeholder="Deliverable description"
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => saveEdit(item.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Save</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => toggleDeliverable(item.id)}
                        className="flex items-start gap-3.5 text-left flex-1 min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                      >
                        <motion.span
                          whileTap={prefersReduced ? undefined : { scale: 0.9 }}
                          className="shrink-0 mt-0.5"
                        >
                          {item.completed ? (
                            <CheckSquare
                              className="w-5 h-5 text-blue-700 dark:text-blue-400"
                              aria-hidden="true"
                            />
                          ) : (
                            <Square
                              className="w-5 h-5 text-slate-400 dark:text-slate-500"
                              aria-hidden="true"
                            />
                          )}
                        </motion.span>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-sm sm:text-base font-semibold ${
                                item.completed
                                  ? "line-through text-slate-400 dark:text-slate-500"
                                  : "text-slate-900 dark:text-white"
                              }`}
                            >
                              {item.name}
                            </span>
                            {item.isCustom && (
                              <span className="text-xs font-medium text-blue-700 dark:text-blue-400">
                                · Custom
                              </span>
                            )}
                          </div>
                          <p
                            className={`mt-1 text-xs sm:text-sm leading-relaxed ${
                              item.completed
                                ? "text-slate-400 dark:text-slate-500"
                                : "text-slate-600 dark:text-slate-300"
                            }`}
                          >
                            {item.description}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          aria-label={`Edit ${item.name}`}
                          className="p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDeliverable(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="p-1.5 text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Add Custom Deliverable */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
          Add Custom Deliverable
        </h2>
        <form onSubmit={handleAdd} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="custom-del-name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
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
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="custom-del-desc"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Description (Optional)
              </label>
              <input
                id="custom-del-desc"
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="e.g., Responsive sizing chart for tops and outerwear"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {formError && (
            <p className="text-xs font-medium text-rose-700 dark:text-rose-400">{formError}</p>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Deliverable</span>
          </button>
        </form>
      </section>
    </div>
  );
}
