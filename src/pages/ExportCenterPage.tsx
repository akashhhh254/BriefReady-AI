import { useState } from "react";
import { Check, Copy, FileDown, FileText, Loader2, Printer } from "lucide-react";
import { useBrief } from "../context/BriefContext";
import { formatBriefAsPlainText } from "./FinalBriefPage";

export function ExportCenterPage() {
  const {
    analysis,
    editedBrief,
    preferences,
    downloadPdfReport,
    isExportingPdf,
    showToast,
  } = useBrief();
  const [copiedReport, setCopiedReport] = useState(false);

  if (!analysis || !editedBrief) return null;

  const confirmedCount = analysis.requirements.filter(
    (r) => r.category === "confirmed"
  ).length;
  const unclearCount = analysis.requirements.filter(
    (r) => r.category === "unclear"
  ).length;
  const missingCount = analysis.requirements.filter(
    (r) => r.category === "missing"
  ).length;
  const completedDeliverables = analysis.deliverables.filter((d) => d.completed).length;

  const handleDownloadTxt = () => {
    const content = formatBriefAsPlainText(editedBrief, analysis.mode);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const slug = (editedBrief.projectTitle || analysis.projectTitle)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `briefready-${slug || "report"}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    showToast("Plain-text brief downloaded.", "success");
  };

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(
        formatBriefAsPlainText(editedBrief, analysis.mode)
      );
      setCopiedReport(true);
      showToast("Complete report copied to clipboard.", "success");
      setTimeout(() => setCopiedReport(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const pdfBlueprint = [
    {
      section: "01–04",
      title: "Cover, Summary & Original Request",
      desc: `BriefReady branding${preferences.organizationName ? ` (${preferences.organizationName})` : ""}, "${editedBrief.projectTitle}", Executive Summary, Project Overview, and verbatim client quote.`,
    },
    {
      section: "05–08",
      title: "Confirmed, Unclear & Missing Specs",
      desc: `Detailed requirement tables for ${confirmedCount} Confirmed, ${unclearCount} Unclear, and ${missingCount} Missing specifications.`,
    },
    {
      section: "09–11",
      title: "Health Score, Coverage & Complexity",
      desc: `Health Score (${analysis.healthScore.score}/100) across 6 dimensions, vector coverage bars, and ${analysis.complexity.level} complexity breakdown.`,
    },
    {
      section: "12–13",
      title: "Risks, Impact & System Recommendations",
      desc: `${analysis.risks.length} risk items with mitigation steps alongside ${analysis.recommendations.length} prioritized system recommendations.`,
    },
    {
      section: "14",
      title: "Client Clarification Questions",
      desc: `${analysis.clientQuestions.length} priority-ranked questions including your edits and recorded client answers.`,
    },
    {
      section: "15–17",
      title: "Deliverables, Final Brief & Evidence",
      desc: `Live checklist (${completedDeliverables}/${analysis.deliverables.length} done), 14-section brief, next steps, and ${preferences.includeEvidenceInPdf ? "verbatim evidence ledger" : "evidence summary"}.`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Export Center Hero Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
              Professional Export Center
            </p>
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900">
              Export Client-Ready Project Brief &amp; Audit Report
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              Your multi-page light-theme PDF automatically includes your latest edited brief
              sections, custom questions, recorded client answers, and deliverables checklist
              progress.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <button
              type="button"
              onClick={downloadPdfReport}
              disabled={isExportingPdf}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              {isExportingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Generating PDF Report...</span>
                </>
              ) : (
                <>
                  <FileDown className="w-4 h-4" aria-hidden="true" />
                  <span>Download Professional PDF Report</span>
                </>
              )}
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download TXT</span>
              </button>

              <button
                type="button"
                onClick={handleCopyReport}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedReport ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Report</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Print Report</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 17-Section PDF Structure Preview */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900">
              17-Section PDF Report Blueprint
            </h2>
            <p className="text-xs text-slate-500">
              Selectable vector text, light executive layout, automatic page overflow
              protection, running headers/footers, tables, and embedded charts.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">
            A4 · Selectable PDFKit Output
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {pdfBlueprint.map((item) => (
            <div
              key={item.section}
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-2"
            >
              <div>
                <p className="text-xs font-mono font-semibold text-blue-700">
                  Sections {item.section}
                </p>
                <h3 className="mt-1 text-sm font-display font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Printable Summary Sheet */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
        <div className="pb-4 border-b border-slate-200">
          <p className="text-xs font-semibold text-slate-500">Printable Brief Summary</p>
          <h2 className="mt-1 text-xl font-display font-bold text-slate-900">
            {editedBrief.projectTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div>
            <h3 className="font-semibold text-slate-900 mb-1.5">Project Overview</h3>
            <p className="text-slate-600 leading-relaxed">{editedBrief.overview}</p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 mb-1.5">Executive Summary</h3>
            <p className="text-slate-600 leading-relaxed">{editedBrief.executiveSummary}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
