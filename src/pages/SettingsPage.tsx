import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileDown,
  RefreshCw,
  Server,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useBrief } from "../context/BriefContext";

const FUTURE_MODULES = [
  "Multiple project templates",
  "AI Scope Change Analyzer",
  "Client Answer Integration",
  "Project Proposal Generator",
  "Project Cost Estimation Assistant",
  "Timeline Planning Assistant",
  "Team Collaboration",
  "Multilingual Brief Generation",
  "Version Comparison",
  "Reusable Project Templates",
];

export function SettingsPage() {
  const {
    preferences,
    updatePreferences,
    health,
    configStatus,
    refreshHealth,
    clearSession,
    history,
    showToast,
  } = useBrief();
  const [checking, setChecking] = useState(false);

  const handleCheckServer = async () => {
    setChecking(true);
    await refreshHealth();
    setChecking(false);
    showToast("Server and AI configuration status refreshed.", "info");
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900">
          Workspace Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Configure PDF report cover preferences, verify backend AI readiness, and manage
          temporary browser session storage.
        </p>
      </div>

      {/* PDF Export Branding Preferences */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <FileDown className="w-5 h-5 text-blue-700" aria-hidden="true" />
          <div>
            <h2 className="text-base font-display font-bold text-slate-900">
              PDF Export Report Preferences
            </h2>
            <p className="text-xs text-slate-500">
              Optional details included on the cover page and headers of your downloaded PDF
              reports.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="pref-author"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Prepared By (Optional)
            </label>
            <input
              id="pref-author"
              type="text"
              value={preferences.preparedBy}
              onChange={(e) => updatePreferences({ preparedBy: e.target.value })}
              placeholder="e.g., Jordan Lee, Lead Consultant"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label
              htmlFor="pref-org"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Studio / Organization Name (Optional)
            </label>
            <input
              id="pref-org"
              type="text"
              value={preferences.organizationName}
              onChange={(e) => updatePreferences({ organizationName: e.target.value })}
              placeholder="e.g., Northstar Digital Studio"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <label className="flex items-start gap-3 pt-2 cursor-pointer">
          <input
            type="checkbox"
            checked={preferences.includeEvidenceInPdf}
            onChange={(e) =>
              updatePreferences({ includeEvidenceInPdf: e.target.checked })
            }
            className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
          />
          <div>
            <span className="text-sm font-semibold text-slate-900 block">
              Include Full Evidence Verification Ledger in PDF
            </span>
            <span className="text-xs text-slate-500">
              Includes the verbatim quote verification table and confidence indicators inside
              the exported PDF report.
            </span>
          </div>
        </label>
      </section>

      {/* Server & AI Connection Check */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Server className="w-5 h-5 text-blue-700" aria-hidden="true" />
            <div>
              <h2 className="text-base font-display font-bold text-slate-900">
                Analysis Server &amp; AI Status
              </h2>
              <p className="text-xs text-slate-500">
                Live AI keys are managed securely on the server—never exposed in browser code.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckServer}
            disabled={checking}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${checking ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>Refresh Status</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs text-slate-500">Backend API</p>
            {health ? (
              <p className="mt-1 text-sm font-semibold text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Online ({configStatus?.environment || "server"})
              </p>
            ) : (
              <p className="mt-1 text-sm font-semibold text-rose-700 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" aria-hidden="true" />
                Unreachable
              </p>
            )}
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs text-slate-500">Gemini AI Provider</p>
            {health?.aiConfigured ? (
              <p className="mt-1 text-sm font-semibold text-emerald-700">
                Configured ({health.model})
              </p>
            ) : (
              <p className="mt-1 text-sm font-semibold text-amber-800">
                Not Configured (Set GEMINI_API_KEY)
              </p>
            )}
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs text-slate-500">Session Storage</p>
            <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
              {history.length} saved brief{history.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>
      </section>

      {/* Session Privacy & Reset */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="text-base font-display font-bold text-slate-900">
              Temporary Browser Session Privacy
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
              BriefReady MVP keeps analyses only in your active browser tab session. Clear all
              history and draft edits anytime.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={clearSession}
          disabled={history.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Clear Session Data</span>
        </button>
      </section>

      {/* Future Possibilities Roadmap (Coming Soon) */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-700" aria-hidden="true" />
            <h2 className="text-base font-display font-bold text-slate-900">
              Planned Workspace Extensions
            </h2>
          </div>
          <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            Coming Soon
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600">
          {FUTURE_MODULES.map((mod) => (
            <div
              key={mod}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
            >
              <span className="font-medium text-slate-800">{mod}</span>
              <span className="text-[11px] font-semibold text-slate-500">Coming Soon</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
