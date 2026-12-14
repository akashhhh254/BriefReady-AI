import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eraser,
  FileInput,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useBrief } from "../context/BriefContext";

const MAX_CHARS = 8000;

const EXAMPLE_PROMPT =
  "I need a modern e-commerce website for my clothing business. It should be fast and user-friendly. Complete it as soon as possible.";

const PRESET_PROMPTS = [
  { label: "Clothing E-Commerce Brief", text: EXAMPLE_PROMPT },
  { label: "Vague App Request", text: "Make me a good app." },
  {
    label: "Conflicting Requirements",
    text: "Create only one page and a separate page for every product.",
  },
  { label: "Minimal Online Shop", text: "Build an online shop." },
];

const ANALYSIS_STEPS = [
  "Validating client request text",
  "Sending request to Gemini AI backend (/api/analyze)",
  "Extracting Confirmed, Unclear & Missing requirements",
  "Verifying verbatim evidence quotes on server",
  "Generating risks, questions & 14-section project brief",
];

export function AnalyzeInputPage() {
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const {
    history,
    draftInput,
    setDraftInput,
    health,
    isAnalyzing,
    analyzeError,
    clearError,
    runAnalysis,
    selectHistoryAnalysis,
    deleteHistoryAnalysis,
  } = useBrief();

  const [inputText, setInputText] = useState(draftInput || "");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  useEffect(() => {
    setDraftInput(inputText);
  }, [inputText, setDraftInput]);

  useEffect(() => {
    if (!isAnalyzing) {
      setActiveStepIdx(0);
      return;
    }
    const timer = setInterval(() => {
      setActiveStepIdx((prev) =>
        prev < ANALYSIS_STEPS.length - 1 ? prev + 1 : prev
      );
    }, 1100);
    return () => clearInterval(timer);
  }, [isAnalyzing]);

  const charCount = inputText.length;

  const handleAnalyze = async () => {
    clearError();
    setValidationError(null);

    if (!inputText.trim()) {
      setValidationError(
        "Please paste or enter a client project request before clicking Analyze Requirements."
      );
      return;
    }

    if (inputText.trim().length < 10) {
      setValidationError(
        "Please enter at least 10 characters so the AI analyzer can identify requirements and gaps."
      );
      return;
    }

    if (inputText.length > MAX_CHARS) {
      setValidationError(`Input exceeds the ${MAX_CHARS.toLocaleString()} character limit.`);
      return;
    }

    const ok = await runAnalysis(inputText);
    if (ok) {
      navigate("/workspace/overview");
    }
  };

  const handleLoadPromptText = (text = EXAMPLE_PROMPT) => {
    clearError();
    setValidationError(null);
    setInputText(text);
  };

  const handleClear = () => {
    clearError();
    setValidationError(null);
    setInputText("");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <p className="text-xs font-semibold tracking-wide text-blue-700 mb-1.5">
          New Project Analysis
        </p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900">
          Let&apos;s Understand Your Project
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
          Paste your client&apos;s project request below. BriefReady uses live Gemini AI and
          backend evidence verification to classify requirements, calculate a Health Score,
          and surface risks.
        </p>
      </motion.div>

      {health && !health.aiConfigured && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3.5 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm text-amber-950">
            <p className="font-semibold">AI Provider Not Configured on Server</p>
            <p className="mt-0.5 text-amber-900">
              Set <code className="font-mono text-xs font-semibold">GEMINI_API_KEY</code> (and
              optionally <code className="font-mono text-xs font-semibold">GEMINI_MODEL</code>)
              in your deployment environment variables and redeploy to run live AI analyses.
            </p>
          </div>
        </div>
      )}

      {/* Input Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <label
            htmlFor="client-request-input"
            className="text-sm font-semibold text-slate-900 flex items-center gap-2"
          >
            <FileInput className="w-4 h-4 text-blue-700" aria-hidden="true" />
            <span>Client Project Request</span>
          </label>

          <span
            className={`text-xs font-mono tabular-nums ${
              charCount > MAX_CHARS ? "text-rose-700 font-semibold" : "text-slate-500"
            }`}
          >
            {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()} chars
          </span>
        </div>

        <textarea
          id="client-request-input"
          rows={8}
          value={inputText}
          onChange={(e) => {
            setInputText(e.target.value);
            if (validationError) setValidationError(null);
            if (analyzeError) clearError();
          }}
          disabled={isAnalyzing}
          placeholder="Paste a real client project description, email, or discovery note here..."
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 disabled:bg-slate-50 disabled:text-slate-500 transition-colors"
        />

        {/* Prompt Fill Helpers (sends real request to live AI) */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
          <span className="font-medium text-slate-600">Example prompts:</span>
          {PRESET_PROMPTS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={isAnalyzing}
              onClick={() => handleLoadPromptText(preset.text)}
              className="text-blue-700 hover:underline underline-offset-2 font-medium cursor-pointer disabled:opacity-50"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Inline Validation Error */}
        {validationError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 flex items-start gap-2.5 text-sm text-rose-900"
          >
            <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Backend Error (Real HTTP Error + Retry) */}
        {analyzeError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3.5 space-y-3 text-sm text-rose-900"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold text-rose-950">
                  Analysis Failed
                  {analyzeError.status ? ` (HTTP ${analyzeError.status})` : ""}
                  {analyzeError.code ? ` · ${analyzeError.code}` : ""}
                </p>
                <p>{analyzeError.message}</p>
              </div>
            </div>
            <div className="pl-6">
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retry Live AI Analysis</span>
              </button>
            </div>
          </div>
        )}

        {/* Step-by-step AI Loading Indicator */}
        {isAnalyzing && (
          <div
            aria-live="polite"
            className="mt-5 rounded-xl border border-blue-200 bg-blue-50/70 p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Loader2
                  className="w-5 h-5 text-blue-700 animate-spin shrink-0"
                  aria-hidden="true"
                />
                <span className="text-sm font-semibold text-slate-900">
                  Running Live Gemini AI Analysis...
                </span>
              </div>
              <span className="text-xs font-mono text-blue-700 tabular-nums">
                Step {activeStepIdx + 1} / {ANALYSIS_STEPS.length}
              </span>
            </div>

            <div className="h-1.5 w-full rounded-full bg-blue-100 overflow-hidden">
              <motion.div
                initial={{ width: "12%" }}
                animate={{
                  width: `${Math.round(((activeStepIdx + 1) / ANALYSIS_STEPS.length) * 100)}%`,
                }}
                transition={{ duration: 0.35 }}
                className="h-full bg-blue-700 rounded-full"
              />
            </div>

            <ul className="space-y-1.5">
              {ANALYSIS_STEPS.map((label, idx) => {
                const done = idx < activeStepIdx;
                const current = idx === activeStepIdx;
                return (
                  <li
                    key={label}
                    className={`flex items-center gap-2 text-xs ${
                      done
                        ? "text-emerald-700 font-medium"
                        : current
                          ? "text-slate-900 font-semibold"
                          : "text-slate-400"
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : current ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{label}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleLoadPromptText(EXAMPLE_PROMPT)}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-blue-700" aria-hidden="true" />
              <span>Paste Example Text</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={isAnalyzing || inputText.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
            >
              <Eraser className="w-4 h-4" aria-hidden="true" />
              <span>Clear Input</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <span>Analyze Requirements</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Session Analysis History Quick List */}
      {history.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-display font-bold text-slate-900">
                Recent Session Analyses
              </h2>
              <p className="text-xs text-slate-500">
                Temporary browser-session history only—cleared automatically when your tab closes.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {history.length} saved in session
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {history.map((entry) => (
              <div
                key={entry.analysis.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {entry.editedBrief.projectTitle || entry.analysis.projectTitle}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    Health {entry.analysis.healthScore.score}/100 ·{" "}
                    {entry.analysis.requirements.length} requirements · Live AI
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      selectHistoryAnalysis(entry.analysis.id);
                      navigate("/workspace/overview");
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors cursor-pointer"
                  >
                    Open Report
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteHistoryAnalysis(entry.analysis.id)}
                    aria-label={`Delete ${entry.analysis.projectTitle}`}
                    className="p-1.5 text-slate-400 hover:text-rose-700 rounded-md cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Privacy Notice */}
      <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          <strong className="font-semibold text-slate-900">
            Privacy &amp; Evidence Policy:
          </strong>{" "}
          Your submitted text is processed via a secure server-side Gemini API route solely to
          perform this analysis and is never stored permanently in a database.
        </div>
      </div>
    </div>
  );
}
