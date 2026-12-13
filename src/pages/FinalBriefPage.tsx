import { useState } from "react";
import { Check, Copy, Edit3, Eye, FileDown, Loader2, RotateCcw } from "lucide-react";
import { useBrief } from "../context/BriefContext";
import type { FinalBriefSections } from "../shared/types";

interface ListSectionConfig {
  key: Exclude<
    keyof FinalBriefSections,
    "projectTitle" | "executiveSummary" | "overview"
  >;
  number: string;
  title: string;
  subtitle: string;
}

const LIST_SECTIONS: ListSectionConfig[] = [
  {
    key: "objectives",
    number: "04",
    title: "Project Objectives",
    subtitle: "Target business and delivery goals once open scope questions are resolved.",
  },
  {
    key: "confirmedRequirements",
    number: "05",
    title: "Confirmed Requirements",
    subtitle: "Explicitly stated client facts verified against the original request.",
  },
  {
    key: "unclearRequirements",
    number: "06",
    title: "Unclear Requirements",
    subtitle: "Subjective, vague, or conflicting details requiring alignment.",
  },
  {
    key: "missingRequirements",
    number: "07",
    title: "Missing Requirements",
    subtitle: "Essential project specifications omitted from the initial request.",
  },
  {
    key: "functionalRequirements",
    number: "08",
    title: "Functional Requirements",
    subtitle: "Core system behaviors distinguishing confirmed asks from proposed features.",
  },
  {
    key: "nonFunctionalRequirements",
    number: "09",
    title: "Non-Functional Requirements",
    subtitle: "Performance, usability, or security expectations (clearly labelled if proposed).",
  },
  {
    key: "expectedDeliverables",
    number: "10",
    title: "Expected Deliverables",
    subtitle: "Planned outputs synced automatically with your Deliverables Checklist.",
  },
  {
    key: "technicalConsiderations",
    number: "11",
    title: "Technical Considerations",
    subtitle: "Explicit distinction between confirmed facts and architectural suggestions.",
  },
  {
    key: "clientQuestions",
    number: "12",
    title: "Client Clarification Questions",
    subtitle: "Prioritized discovery questions (including any recorded client answers).",
  },
  {
    key: "riskAssessment",
    number: "13",
    title: "Risk Assessment",
    subtitle: "Identified scope, schedule, and technical estimation risks.",
  },
  {
    key: "aiRecommendations",
    number: "14",
    title: "AI Recommendations",
    subtitle: "Advisory next steps—kept strictly separate from confirmed requirements.",
  },
  {
    key: "nextSteps",
    number: "15",
    title: "Next Steps",
    subtitle: "Recommended handoff sequence to reach statement-of-work sign-off.",
  },
];

export function formatBriefAsPlainText(
  editedBrief: FinalBriefSections,
  mode: "live-ai" | "demo"
): string {
  const formatBullets = (arr: string[]) =>
    arr.filter((s) => s.trim()).length > 0
      ? arr.filter((s) => s.trim()).map((item) => `- ${item}`)
      : ["- None recorded."];

  return [
    `1. PROJECT TITLE: ${editedBrief.projectTitle}`,
    `Source Mode: ${mode === "demo" ? "Sample Demo Mode" : "Live AI Verified"}`,
    `====================================================================`,
    "",
    "2. EXECUTIVE SUMMARY",
    editedBrief.executiveSummary,
    "",
    "3. PROJECT OVERVIEW",
    editedBrief.overview,
    "",
    ...LIST_SECTIONS.flatMap((sec) => [
      `${Number(sec.number)}. ${sec.title.toUpperCase()}`,
      ...formatBullets(editedBrief[sec.key]),
      "",
    ]),
  ].join("\n");
}

export function FinalBriefPage() {
  const {
    analysis,
    editedBrief,
    updateBriefField,
    resetBriefToGenerated,
    downloadPdfReport,
    isExportingPdf,
    showToast,
  } = useBrief();

  const [viewMode, setViewMode] = useState<"edit" | "preview">("edit");
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  if (!analysis || !editedBrief) return null;

  const handleCopyComplete = async () => {
    try {
      await navigator.clipboard.writeText(
        formatBriefAsPlainText(editedBrief, analysis.mode)
      );
      setCopiedAll(true);
      showToast("Complete 15-section brief copied.", "success");
      setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleCopySection = async (key: string, title: string, content: string) => {
    try {
      await navigator.clipboard.writeText(`${title}\n${content}`);
      setCopiedSection(key);
      setTimeout(() => setCopiedSection(null), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            15-Section Final Project Brief
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Edit any section or switch to Live Preview. Confirmed facts stay separated from
            proposed items and open questions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Edit / Live Preview Toggle */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode("edit")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                viewMode === "edit"
                  ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Edit Sections</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("preview")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                viewMode === "preview"
                  ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Live Preview</span>
            </button>
          </div>

          <button
            type="button"
            onClick={resetBriefToGenerated}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Edits</span>
          </button>

          <button
            type="button"
            onClick={handleCopyComplete}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-slate-800 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
          >
            {copiedAll ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                <span>Brief Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy Entire Brief</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={downloadPdfReport}
            disabled={isExportingPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
          >
            {isExportingPdf ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {viewMode === "preview" ? (
        /* Live Formatted Preview */
        <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 space-y-8">
          <header className="pb-6 border-b border-slate-200 dark:border-slate-800">
            <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
              01 · Project Brief Document
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
              {editedBrief.projectTitle}
            </h2>
          </header>

          <div className="space-y-2">
            <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
              02. Executive Summary
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
              {editedBrief.executiveSummary}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
              03. Project Overview
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
              {editedBrief.overview}
            </p>
          </div>

          {LIST_SECTIONS.map((sec) => {
            const items = editedBrief[sec.key].filter((s) => s.trim().length > 0);
            return (
              <div key={sec.key} className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                  {sec.number}. {sec.title}
                </h3>
                {items.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">None recorded.</p>
                ) : (
                  <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                    {items.map((line, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="text-blue-700 dark:text-blue-400 font-bold">·</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </article>
      ) : (
        /* Editable 15 Sections */
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
          {/* 01. Project Title */}
          <section className="p-6">
            <div className="flex items-center justify-between gap-4 mb-2">
              <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
                01. Project Title
              </h2>
              <button
                type="button"
                onClick={() =>
                  handleCopySection("title", "1. Project Title", editedBrief.projectTitle)
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md cursor-pointer"
              >
                {copiedSection === "title" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedSection === "title" ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <input
              type="text"
              aria-label="Project Title"
              value={editedBrief.projectTitle}
              onChange={(e) => updateBriefField("projectTitle", e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-950 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </section>

          {/* 02. Executive Summary */}
          <section className="p-6">
            <div className="flex items-center justify-between gap-4 mb-2">
              <div>
                <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
                  02. Executive Summary
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Concise leadership summary of request clarity and required decisions.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopySection(
                    "exec",
                    "2. Executive Summary",
                    editedBrief.executiveSummary
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md cursor-pointer shrink-0"
              >
                {copiedSection === "exec" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedSection === "exec" ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <textarea
              aria-label="Executive Summary"
              rows={3}
              value={editedBrief.executiveSummary}
              onChange={(e) => updateBriefField("executiveSummary", e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 leading-relaxed focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </section>

          {/* 03. Project Overview */}
          <section className="p-6">
            <div className="flex items-center justify-between gap-4 mb-2">
              <div>
                <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
                  03. Project Overview
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Background context based strictly on the client&apos;s request.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopySection("overview", "3. Project Overview", editedBrief.overview)
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md cursor-pointer shrink-0"
              >
                {copiedSection === "overview" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedSection === "overview" ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <textarea
              aria-label="Project Overview"
              rows={3}
              value={editedBrief.overview}
              onChange={(e) => updateBriefField("overview", e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 leading-relaxed focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </section>

          {/* 04 - 15 List Sections */}
          {LIST_SECTIONS.map((sec) => {
            const items = editedBrief[sec.key];
            const textValue = items.join("\n");

            return (
              <section key={sec.key} className="p-6">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <div>
                    <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
                      {sec.number}. {sec.title}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {sec.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleCopySection(
                        sec.key,
                        `${Number(sec.number)}. ${sec.title}`,
                        items.map((line) => `- ${line}`).join("\n")
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md cursor-pointer shrink-0"
                  >
                    {copiedSection === sec.key ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedSection === sec.key ? "Copied" : "Copy"}</span>
                  </button>
                </div>

                <textarea
                  aria-label={sec.title}
                  rows={Math.max(3, Math.min(7, items.length + 1))}
                  value={textValue}
                  onChange={(e) => updateBriefField(sec.key, e.target.value.split("\n"))}
                  placeholder="One item per line..."
                  className="mt-2 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 leading-relaxed focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                  One item per line · Syncs directly with the PDF Export Center
                </p>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
