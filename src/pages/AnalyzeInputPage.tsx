import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eraser,
  FileInput,
  Info,
  Loader2,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { useBrief } from "../context/BriefContext";

const MAX_CHARS = 8000;

const EXAMPLE_INPUT =
  "I need a modern e-commerce website for my clothing business. It should be fast and user-friendly. Complete it as soon as possible.";

const PRESET_SAMPLES = [
  { label: "Clothing E-Commerce (Sample)", text: EXAMPLE_INPUT },
  { label: "Vague App Request", text: "Make me a good app." },
  {
    label: "Conflicting Requirements",
    text: "Create only one page and a separate page for every product.",
  },
  { label: "Minimal Online Shop", text: "Build an online shop." },
];

const ANALYSIS_STEPS = [
  "Validating client request text",
  "Extracting Confirmed, Unclear & Missing requirements",
  "Verifying verbatim evidence quotes on backend",
  "Computing Health Score, Complexity & Risk Analysis",
  "Generating prioritized questions & 15-section brief",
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
    }, 950);
    return () => clearInterval(timer);
  }, [isAnalyzing]);

  const trimmedLength = inputText.trim().length;
  const charCount = inputText.length;

  const handleAnalyze = async (useDemo = false) => {
    clearError();
    setValidationError(null);

    const textToAnalyze = useDemo && trimmedLength === 0 ? EXAMPLE_INPUT : inputText;

    if (!textToAnalyze.trim()) {
      setValidationError(
        "Please paste or enter a client project request before clicking Analyze Requirements."
      );
      return;
    }

    if (textToAnalyze.trim().length < 10) {
      setValidationError(
        "Please enter at least 10 characters so the analyzer can identify requirements and gaps."
      );
      return;
    }

    if (textToAnalyze.length > MAX_CHARS) {
      setValidationError(`Input exceeds the ${MAX_CHARS.toLocaleString()} character limit.`);
      return;
    }

    const ok = await runAnalysis(textToAnalyze, { useDemo });
    if (ok) {
      navigate("/workspace/overview");
    }
  };

  const handleLoadExample = (text = EXAMPLE_INPUT) => {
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
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 py-10 sm:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-8"
          >
            <p className="text-xs font-semibold tracking-wide text-blue-700 dark:text-blue-400 mb-2">
              Project Intake Workspace
            </p>
            <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
              Let&apos;s Understand Your Project
            </h1>
            <p className="mt-2.5 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Paste your client&apos;s project request below. Our AI will classify
              requirements, verify verbatim evidence, score clarity, and flag risks.
            </p>
          </motion.div>

          {health && !health.aiConfigured && (
            <div className="mb-6 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3.5 flex items-start gap-3">
              <Info
                className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-sm text-amber-950 dark:text-amber-200">
                <p className="font-semibold">Demo Mode Available (AI API Key Not Configured)</p>
                <p className="mt-0.5 text-amber-900 dark:text-amber-300">
                  Live AI analysis requires{" "}
                  <code className="font-mono text-xs">GEMINI_API_KEY</code> on the server.
                  Load the <strong>Example Input</strong> to run the full workflow in
                  clearly labelled Demo Mode.
                </p>
              </div>
            </div>
          )}

          {/* Input Card */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <label
                htmlFor="client-request-input"
                className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2"
              >
                <FileInput className="w-4 h-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <span>Client Project Request</span>
              </label>

              <span
                className={`text-xs font-mono tabular-nums ${
                  charCount > MAX_CHARS
                    ? "text-rose-700 dark:text-rose-400 font-semibold"
                    : "text-slate-500 dark:text-slate-400"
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
              placeholder="Example: I need a modern e-commerce website for my clothing business. It should be fast and user-friendly. Complete it as soon as possible."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-3.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 disabled:bg-slate-50 dark:disabled:bg-slate-900 disabled:text-slate-500 transition-colors"
            />

            {/* Quick Test Presets */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Test scenarios:
              </span>
              {PRESET_SAMPLES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => handleLoadExample(sample.text)}
                  className="text-blue-700 dark:text-blue-400 hover:underline underline-offset-2 font-medium cursor-pointer disabled:opacity-50"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            {/* Inline Validation Error */}
            {validationError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 flex items-start gap-2.5 text-sm text-rose-900 dark:text-rose-200"
              >
                <AlertCircle className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Backend Error */}
            {analyzeError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-4 py-3.5 space-y-3 text-sm text-rose-900 dark:text-rose-200"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{analyzeError.message}</span>
                </div>
                {analyzeError.demoAvailable && (
                  <div className="pl-6">
                    <button
                      type="button"
                      onClick={() => {
                        setInputText(EXAMPLE_INPUT);
                        handleAnalyze(true);
                      }}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <span>Load Sample Test &amp; Run Demo Mode</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Step-by-step AI Loading Indicator */}
            {isAnalyzing && (
              <div
                aria-live="polite"
                className="mt-5 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/30 p-5 space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Loader2 className="w-5 h-5 text-blue-700 dark:text-blue-400 animate-spin shrink-0" aria-hidden="true" />
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      Analyzing Project Brief...
                    </span>
                  </div>
                  <span className="text-xs font-mono text-blue-700 dark:text-blue-300 tabular-nums">
                    Step {activeStepIdx + 1} / {ANALYSIS_STEPS.length}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="h-1.5 w-full rounded-full bg-blue-100 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={{ width: "12%" }}
                    animate={{
                      width: `${Math.round(((activeStepIdx + 1) / ANALYSIS_STEPS.length) * 100)}%`,
                    }}
                    transition={{ duration: 0.35 }}
                    className="h-full bg-blue-700 dark:bg-blue-500 rounded-full"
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
                            ? "text-emerald-700 dark:text-emerald-400 font-medium"
                            : current
                              ? "text-slate-900 dark:text-white font-semibold"
                              : "text-slate-400 dark:text-slate-500"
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
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleLoadExample(EXAMPLE_INPUT)}
                  disabled={isAnalyzing}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  <span>Example Input</span>
                </button>

                <button
                  type="button"
                  onClick={handleClear}
                  disabled={isAnalyzing || inputText.length === 0}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
                >
                  <Eraser className="w-4 h-4" aria-hidden="true" />
                  <span>Clear Input</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleAnalyze(false)}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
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
            <section className="mt-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
                    Recent Session Analyses
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Temporary browser-session history only—cleared automatically when your
                    tab closes.
                  </p>
                </div>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {history.length} saved in session
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {history.map((entry) => (
                  <div
                    key={entry.analysis.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {entry.editedBrief.projectTitle || entry.analysis.projectTitle}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        Health {entry.analysis.healthScore.score}/100 ·{" "}
                        {entry.analysis.requirements.length} requirements ·{" "}
                        {entry.analysis.mode === "demo" ? "Demo Mode" : "Live AI"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          selectHistoryAnalysis(entry.analysis.id);
                          navigate("/workspace/overview");
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-md transition-colors cursor-pointer"
                      >
                        Open Report
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteHistoryAnalysis(entry.analysis.id)}
                        aria-label={`Delete ${entry.analysis.projectTitle}`}
                        className="p-1.5 text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 rounded-md cursor-pointer"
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
          <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4 flex items-start gap-3">
            <ShieldCheck
              className="w-5 h-5 text-slate-700 dark:text-slate-300 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              <strong className="font-semibold text-slate-900 dark:text-white">
                Privacy &amp; Evidence Policy:
              </strong>{" "}
              Your submitted text is processed via a secure backend route solely to perform
              this analysis and is never stored permanently in a database.
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
