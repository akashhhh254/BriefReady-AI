import React from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ClipboardCheck,
  FileCheck2,
  FileText,
  HelpCircle,
  Info,
  LayoutDashboard,
  Plus,
  SearchCheck,
  Trash2,
} from "lucide-react";
import { BrandMark } from "./Navbar";
import { useBrief } from "../context/BriefContext";

const SAMPLE_CLIENT_INPUT =
  "I need a modern e-commerce website for my clothing business. It should be fast and user-friendly. Complete it as soon as possible.";

const NAV_ITEMS = [
  {
    to: "/workspace/analysis",
    label: "Analysis Dashboard",
    icon: LayoutDashboard,
  },
  {
    to: "/workspace/evidence",
    label: "Evidence View",
    icon: SearchCheck,
  },
  {
    to: "/workspace/questions",
    label: "Client Questions",
    icon: HelpCircle,
  },
  {
    to: "/workspace/deliverables",
    label: "Deliverables Checklist",
    icon: ClipboardCheck,
  },
  {
    to: "/workspace/brief",
    label: "Final Project Brief",
    icon: FileText,
  },
];

export function WorkspaceLayout({ children }: { children?: React.ReactNode }) {
  const { analysis, runAnalysis, isAnalyzing, clearSession } = useBrief();
  const location = useLocation();
  const navigate = useNavigate();

  const currentNav =
    NAV_ITEMS.find((item) => location.pathname.startsWith(item.to)) || NAV_ITEMS[0];

  const handleLoadSample = async () => {
    const ok = await runAnalysis(SAMPLE_CLIENT_INPUT, { useDemo: true });
    if (ok) {
      navigate("/workspace/analysis");
    }
  };

  if (!analysis) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <header className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-lg font-display font-bold text-slate-900"
          >
            <BrandMark />
            <span>BriefReady</span>
          </Link>
          <Link
            to="/analyze"
            className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-blue-700 rounded-lg transition-colors"
          >
            Analyze Your Project
          </Link>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 mb-4">
              <FileCheck2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-display font-bold text-slate-900">
              No Active Project Analysis
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Paste a client project request to inspect confirmed requirements, unclear
              assumptions, missing details, evidence verification, and your editable brief.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/analyze"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-blue-700 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Paste Client Request</span>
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
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200">
        <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-base font-display font-bold text-slate-900 whitespace-nowrap"
          >
            <BrandMark />
            <span>BriefReady</span>
          </Link>
        </div>

        <div className="p-4 border-b border-slate-100">
          <p className="text-xs font-medium text-slate-500">Active Brief</p>
          <p className="mt-1 text-sm font-semibold text-slate-900 line-clamp-2">
            {analysis.projectTitle}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {analysis.mode === "demo" ? "Sample Demo Dataset" : "Live AI Analysis"}
          </p>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Workspace Views">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-2">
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
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear Session</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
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

            <div className="flex items-center gap-3 shrink-0">
              <span className="hidden sm:inline text-xs font-medium text-slate-500">
                {analysis.mode === "demo" ? "Demo Mode" : "Live AI Verified"}
              </span>
              <Link
                to="/analyze"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Input</span>
              </Link>
            </div>
          </div>

          {/* Mobile / Tablet Navigation Bar */}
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
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        {/* Honest Notices */}
        <div className="px-4 sm:px-6 lg:px-8 pt-6 max-w-6xl w-full mx-auto space-y-3">
          {analysis.mode === "demo" && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="font-semibold">Demo Mode Notice:</span>{" "}
                {analysis.notice ||
                  "Displayed results use sample test data because GEMINI_API_KEY is not configured on the server."}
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

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl w-full mx-auto">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}
