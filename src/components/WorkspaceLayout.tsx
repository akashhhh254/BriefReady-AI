import React from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ClipboardCheck,
  FileCheck2,
  FileDown,
  FilePlus2,
  FileText,
  HelpCircle,
  History,
  Info,
  LayoutDashboard,
  ListChecks,
  Loader2,
  Plus,
  Settings,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { BrandMark } from "./Navbar";
import { useBrief } from "../context/BriefContext";

const SAMPLE_CLIENT_INPUT =
  "I need a modern e-commerce website for my clothing business. It should be fast and user-friendly. Complete it as soon as possible.";

const NAV_ITEMS = [
  { to: "/workspace/overview", label: "Overview", icon: LayoutDashboard },
  { to: "/workspace/new", label: "New Analysis", icon: FilePlus2 },
  { to: "/workspace/history", label: "Analysis History", icon: History },
  { to: "/workspace/requirements", label: "Requirements", icon: ListChecks },
  { to: "/workspace/risks", label: "Risk Analysis", icon: ShieldAlert },
  { to: "/workspace/questions", label: "Client Questions", icon: HelpCircle },
  { to: "/workspace/deliverables", label: "Deliverables", icon: ClipboardCheck },
  { to: "/workspace/brief", label: "Project Brief", icon: FileText },
  { to: "/workspace/export", label: "Export Center", icon: FileDown },
  { to: "/workspace/settings", label: "Settings", icon: Settings },
];

const NO_ANALYSIS_REQUIRED_ROUTES = [
  "/workspace/new",
  "/workspace/history",
  "/workspace/settings",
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
    clearSession,
  } = useBrief();
  const location = useLocation();
  const navigate = useNavigate();

  const currentNav =
    NAV_ITEMS.find((item) => location.pathname.startsWith(item.to)) ||
    (location.pathname.startsWith("/workspace/evidence")
      ? { to: "/workspace/evidence", label: "Evidence Verification", icon: ListChecks }
      : location.pathname.startsWith("/workspace/recommendations")
        ? { to: "/workspace/recommendations", label: "AI Recommendations", icon: ShieldAlert }
        : NAV_ITEMS[0]);

  const routeNeedsAnalysis = !NO_ANALYSIS_REQUIRED_ROUTES.some((prefix) =>
    location.pathname.startsWith(prefix)
  );

  const handleLoadSample = async () => {
    const ok = await runAnalysis(SAMPLE_CLIENT_INPUT, { useDemo: true });
    if (ok) {
      navigate("/workspace/overview");
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200">
        <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-base font-display font-bold text-slate-900 whitespace-nowrap"
          >
            <BrandMark />
            <span>BriefReady</span>
          </Link>
          <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
            Workspace
          </span>
        </div>

        {/* Active Brief Summary */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/60">
          <p className="text-[11px] font-medium text-slate-500">Active Project Brief</p>
          {analysis && editedBrief ? (
            <>
              <p className="mt-1 text-sm font-semibold text-slate-900 line-clamp-2">
                {editedBrief.projectTitle || analysis.projectTitle}
              </p>
              <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                Health {analysis.healthScore.score}/100 ·{" "}
                {analysis.mode === "demo" ? "Demo Mode" : "Live AI"}
              </p>
            </>
          ) : (
            <p className="mt-1 text-xs text-slate-500">
              No active brief yet. Start a new analysis or load a sample.
            </p>
          )}
        </div>

        {/* Exact 10 Sidebar Items */}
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
                  `flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-blue-700 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.to === "/workspace/history" && history.length > 0 && (
                      <span
                        className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded ${
                          isActive
                            ? "bg-blue-800 text-blue-100"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {history.length}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}

          {/* Quick Session Switcher */}
          {history.length > 0 && (
            <div className="pt-4 mt-4 border-t border-slate-200">
              <p className="px-2 mb-1.5 text-[11px] font-semibold text-slate-500">
                Recent Session Switcher
              </p>
              <div className="space-y-1 max-h-28 overflow-y-auto">
                {history.slice(0, 5).map((entry) => {
                  const isCurrent = entry.analysis.id === analysis?.id;
                  return (
                    <button
                      key={entry.analysis.id}
                      type="button"
                      onClick={() => {
                        selectHistoryAnalysis(entry.analysis.id);
                        navigate("/workspace/overview");
                      }}
                      className={`w-full truncate text-left px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                        isCurrent
                          ? "bg-blue-50 text-blue-800 font-semibold"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                      title={entry.editedBrief.projectTitle || entry.analysis.projectTitle}
                    >
                      {entry.editedBrief.projectTitle || entry.analysis.projectTitle}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-2">
          <Link
            to="/workspace/new"
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Project Analysis</span>
          </Link>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearSession();
                navigate("/workspace/new");
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear Session Data</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
          <div className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                to="/"
                className="lg:hidden inline-flex items-center gap-2 text-base font-display font-bold text-slate-900 shrink-0"
              >
                <BrandMark />
                <span className="hidden sm:inline">BriefReady</span>
              </Link>
              <span className="hidden sm:inline text-slate-300 lg:hidden">/</span>
              <div className="flex items-center gap-2 text-sm min-w-0">
                <span className="hidden lg:inline text-slate-500">Workspace</span>
                <span className="hidden lg:inline text-slate-300">/</span>
                <span className="font-semibold text-slate-900 truncate">
                  {currentNav.label}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {analysis && (
                <button
                  type="button"
                  onClick={downloadPdfReport}
                  disabled={isExportingPdf}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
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
              )}

              <Link
                to="/workspace/new"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>New Analysis</span>
              </Link>
            </div>
          </div>

          {/* Mobile / Tablet Tab Strip */}
          <nav
            aria-label="Workspace Mobile Views"
            className="lg:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-1.5 overflow-x-auto"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? "bg-blue-700 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        {/* Honest Demo & Validation Notices */}
        {analysis && routeNeedsAnalysis && (
          <div className="no-print px-4 sm:px-6 lg:px-8 pt-6 max-w-6xl w-full mx-auto space-y-3">
            {analysis.mode === "demo" && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
                <Info
                  className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <span className="font-semibold">Demo Mode Notice:</span>{" "}
                  {analysis.notice ||
                    "Displayed results use sample test data for demonstration."}
                </div>
              </div>
            )}

            {analysis.validationReport.downgradedCount > 0 && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
                <AlertTriangle
                  className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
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
        )}

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl w-full mx-auto">
          {routeNeedsAnalysis && (!analysis || !editedBrief) ? (
            <div className="min-h-[60vh] flex items-center justify-center">
              <div className="max-w-lg w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 mb-4">
                  <FileCheck2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <h1 className="text-xl font-display font-bold text-slate-900">
                  No Active Project Analysis
                </h1>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Start a new analysis by pasting your client&apos;s project request, or load
                  the clothing e-commerce sample to explore all workspace tools and the PDF
                  Export Center.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    to="/workspace/new"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Start New Analysis</span>
                  </Link>
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={handleLoadSample}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <span>{isAnalyzing ? "Loading Sample..." : "Load Sample Analysis"}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            children || <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}
