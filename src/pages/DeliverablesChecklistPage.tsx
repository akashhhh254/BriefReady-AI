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
        <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900">
          Deliverables Checklist
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Mark tasks complete, edit descriptions, add custom items, and filter progress.
          Changes sync automatically to your Project Brief and PDF export.
        </p>
      </div>

      {/* Progress Summary Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Completion Progress</p>
            <p className="mt-1 text-3xl font-display font-bold text-slate-900">
              <AnimatedCounter value={percentage} suffix="%" />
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
          <motion.div
            initial={false}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: prefersReduced ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="h-full bg-blue-700 rounded-full"
          />
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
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
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Checklist */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {visibleDeliverables.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No deliverables match the selected filter.
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {visibleDeliverables.map((item) => {
              const isEditing = editingId === item.id;
              return (
                <li
                  key={item.id}
                  className={`p-4 sm:p-5 transition-colors ${
                    item.completed ? "bg-slate-50/70" : "hover:bg-slate-50"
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
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                        />
                        <input
                          type="text"
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          placeholder="Deliverable description"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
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
                          className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:underline cursor-pointer"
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
                            <CheckSquare className="w-5 h-5 text-blue-700" aria-hidden="true" />
                          ) : (
                            <Square className="w-5 h-5 text-slate-400" aria-hidden="true" />
                          )}
                        </motion.span>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-sm sm:text-base font-semibold ${
                                item.completed
                                  ? "line-through text-slate-400"
                                  : "text-slate-900"
                              }`}
                            >
                              {item.name}
                            </span>
                            {item.isCustom && (
                              <span className="text-xs font-medium text-blue-700">
                                · Custom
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

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          aria-label={`Edit ${item.name}`}
                          className="p-1.5 text-slate-400 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDeliverable(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="p-1.5 text-slate-400 hover:text-rose-700 rounded-md hover:bg-rose-50 cursor-pointer"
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
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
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
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {formError && <p className="text-xs font-medium text-rose-700">{formError}</p>}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Deliverable</span>
          </button>
        </form>
      </section>
    </div>
  );
}
