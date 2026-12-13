import React from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ClipboardCheck,
  FileCheck2,
  FileDown,
  FileText,
  HelpCircle,
  History,
  Info,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  Loader2,
  Plus,
  SearchCheck,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { BrandMark, ThemeToggleButton } from "./Navbar";
import { useBrief } from "../context/BriefContext";

const SAMPLE_CLIENT_INPUT =
  "I need a modern e-commerce website for my clothing business. It should be fast and user-friendly. Complete it as soon as possible.";

const NAV_ITEMS = [
  { to: "/workspace/overview", label: "Overview", icon: LayoutDashboard },
  { to: "/workspace/requirements", label: "Requirements", icon: ListChecks },
  { to: "/workspace/evidence", label: "Evidence", icon: SearchCheck },
  { to: "/workspace/risks", label: "Risk Analysis", icon: ShieldAlert },
  { to: "/workspace/recommendations", label: "AI Recommendations", icon: Lightbulb },
  { to: "/workspace/questions", label: "Client Questions", icon: HelpCircle },
  { to: "/workspace/deliverables", label: "Deliverables", icon: ClipboardCheck },
  { to: "/workspace/brief", label: "Final Brief", icon: FileText },
  { to: "/workspace/export", label: "Export Center", icon: FileDown },
];

export function WorkspaceLayout({ children }: { children?: React.ReactNode }) {
  const {
    history,
    analysis,
    editedBrief,
    runAnalysis,
    isAnalyzing,
    isExportingPdf,
    downloadPdfReport,
    selectHistoryAnalysis,
    deleteHistoryAnalysis,
    clearSession,
  } = useBrief();
  const location = useLocation();
  const navigate = useNavigate();

  const currentNav =
    NAV_ITEMS.find((item) => location.pathname.startsWith(item.to)) || NAV_ITEMS[0];

  const handleLoadSample = async () => {
    const ok = await runAnalysis(SAMPLE_CLIENT_INPUT, { useDemo: true });
    if (ok) {
      navigate("/workspace/overview");
    }
  };

  if (!analysis || !editedBrief) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <header className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-6 h-16 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-lg font-display font-bold text-slate-900 dark:text-white"
          >
            <BrandMark />
            <span>BriefReady</span>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggleButton />
            <Link
              to="/analyze"
              className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              Analyze Your Project
            </Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center shadow-sm">
            <div className="mx-auto w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 mb-4">
              <FileCheck2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
              No Active Project Analysis
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Paste a client project request to inspect confirmed requirements, health score,
              risk analysis, evidence verification, your editable brief, and the PDF Export
              Center.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/analyze"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Paste Client Request</span>
              </Link>
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={handleLoadSample}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                <span>{isAnalyzing ? "Loading Sample..." : "Load Sample Analysis"}</span>
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
        <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-base font-display font-bold text-slate-900 dark:text-white whitespace-nowrap"
          >
            <BrandMark />
            <span>BriefReady</span>
          </Link>
        </div>

        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Active Project Brief
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
            {editedBrief.projectTitle || analysis.projectTitle}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Health {analysis.healthScore.score}/100 ·{" "}
            {analysis.mode === "demo" ? "Demo Mode" : "Live AI"}
          </p>
        </div>

        <nav
          className="flex-1 p-3 space-y-1 overflow-y-auto"
          aria-label="Workspace Navigation"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-slate-900 dark:bg-blue-600 text-white"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}

          {/* Session Analysis History */}
          <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="px-2 mb-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <History className="w-3.5 h-3.5" aria-hidden="true" />
                Session History ({history.length})
              </span>
            </div>
            <p className="px-2 mb-2 text-[11px] text-slate-400 dark:text-slate-500 leading-snug">
              Temporary session storage only.
            </p>
            <div className="space-y-1 max-h-36 overflow-y-auto">
              {history.map((entry) => {
                const isCurrent = entry.analysis.id === analysis.id;
                return (
                  <div
                    key={entry.analysis.id}
                    className={`group flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                      isCurrent
                        ? "bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 font-semibold"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => selectHistoryAnalysis(entry.analysis.id)}
                      className="truncate text-left flex-1 cursor-pointer"
                      title={entry.editedBrief.projectTitle || entry.analysis.projectTitle}
                    >
                      {entry.editedBrief.projectTitle || entry.analysis.projectTitle}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteHistoryAnalysis(entry.analysis.id)}
                      aria-label={`Delete ${entry.analysis.projectTitle}`}
                      className="opacity-60 hover:opacity-100 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <Link
            to="/analyze"
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Project Analysis</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              clearSession();
              navigate("/analyze");
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear Session History</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
          <div className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                to="/"
                className="lg:hidden inline-flex items-center gap-2 text-base font-display font-bold text-slate-900 dark:text-white shrink-0"
              >
                <BrandMark />
                <span className="hidden sm:inline">BriefReady</span>
              </Link>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700 lg:hidden">
                /
              </span>
              <div className="flex items-center gap-2 text-sm min-w-0">
                <span className="hidden lg:inline text-slate-500 dark:text-slate-400">
                  Workspace
                </span>
                <span className="hidden lg:inline text-slate-300 dark:text-slate-700">/</span>
                <span className="font-semibold text-slate-900 dark:text-white truncate">
                  {currentNav.label}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <ThemeToggleButton />

              <button
                type="button"
                onClick={downloadPdfReport}
                disabled={isExportingPdf}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                {isExportingPdf ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    <span>Generating PDF...</span>
                  </>
                ) : (
                  <>
                    <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Download PDF Report</span>
                  </>
                )}
              </button>

              <Link
                to="/analyze"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>New Request</span>
              </Link>
            </div>
          </div>

          {/* Mobile / Tablet Tab Strip */}
          <nav
            aria-label="Workspace Mobile Views"
            className="lg:hidden border-t border-slate-100 dark:border-slate-800 px-4 py-2 flex items-center gap-1.5 overflow-x-auto"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? "bg-slate-900 dark:bg-blue-600 text-white"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        {/* Honest Demo & Validation Notices */}
        <div className="no-print px-4 sm:px-6 lg:px-8 pt-6 max-w-6xl w-full mx-auto space-y-3">
          {analysis.mode === "demo" && (
            <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-amber-950 dark:text-amber-200">
              <Info
                className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <span className="font-semibold">Demo Mode Notice:</span>{" "}
                {analysis.notice ||
                  "Displayed results use sample test data because GEMINI_API_KEY is not configured on the server."}
              </div>
            </div>
          )}

          {analysis.validationReport.downgradedCount > 0 && (
            <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-amber-950 dark:text-amber-200">
              <AlertTriangle
                className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <span className="font-semibold">Evidence Safeguard Applied:</span>{" "}
                {analysis.validationReport.downgradedCount} requirement(s) were automatically
                reclassified from Confirmed to Unclear because their cited evidence could not
                be verified verbatim in the original client text.
              </div>
            </div>
          )}
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl w-full mx-auto">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}
