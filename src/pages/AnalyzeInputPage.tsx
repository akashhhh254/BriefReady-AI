import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Eraser,
  FileInput,
  Info,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { useBrief } from "../context/BriefContext";

const MAX_CHARS = 8000;

const EXAMPLE_INPUT =
  "I need a modern e-commerce website for my clothing business. It should be fast and user-friendly. Complete it as soon as possible.";

const PRESET_SAMPLES = [
  {
    label: "Clothing E-Commerce (Standard Sample)",
    text: EXAMPLE_INPUT,
  },
  {
    label: "Vague App Request",
    text: "Make me a good app.",
  },
  {
    label: "Conflicting Requirements",
    text: "Create only one page and a separate page for every product.",
  },
  {
    label: "Minimal Online Shop",
    text: "Build an online shop.",
  },
];

export function AnalyzeInputPage() {
  const navigate = useNavigate();
  const {
    draftInput,
    setDraftInput,
    health,
    isAnalyzing,
    analyzeError,
    clearError,
    runAnalysis,
  } = useBrief();

  const [inputText, setInputText] = useState(draftInput || "");
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setDraftInput(inputText);
  }, [inputText, setDraftInput]);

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
      navigate("/workspace/analysis");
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
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1 py-10 sm:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <p className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
              Project Intake Workspace
            </p>
            <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-slate-900">
              Let&apos;s Understand Your Project
            </h1>
            <p className="mt-2.5 text-base text-slate-600 leading-relaxed">
              Paste your client&apos;s project request below. Our AI will identify
              requirements and gaps.
            </p>
          </div>

          {/* Demo-mode server availability notice (honest indicator) */}
          {health && !health.aiConfigured && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm text-amber-950">
                <p className="font-semibold">Demo Mode Available (AI API Key Not Configured)</p>
                <p className="mt-0.5 text-amber-900">
                  Live AI analysis requires <code className="font-mono text-xs">GEMINI_API_KEY</code> on
                  the server. You can run the <strong>Example Input</strong> right now in
                  clearly labelled Demo Mode to explore the full analysis workflow.
                </p>
              </div>
            </div>
          )}

          {/* Main Input Surface */}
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
              placeholder="Example: I need a modern e-commerce website for my clothing business. It should be fast and user-friendly. Complete it as soon as possible."
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 disabled:bg-slate-50 disabled:text-slate-500 transition-colors"
            />

            {/* Quick Sample Selectors */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
              <span className="font-medium text-slate-600">Test scenarios:</span>
              {PRESET_SAMPLES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => handleLoadExample(sample.text)}
                  className="text-blue-700 hover:text-blue-800 hover:underline underline-offset-2 font-medium cursor-pointer disabled:opacity-50"
                >
                  {sample.label}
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

            {/* Backend Error / AI Unavailable */}
            {analyzeError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3.5 space-y-3 text-sm text-rose-900"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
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
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <span>Load Sample Test &amp; Run Demo Mode</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Loading Progress State */}
            {isAnalyzing && (
              <div
                aria-live="polite"
                className="mt-5 rounded-lg border border-blue-200 bg-blue-50/70 px-4 py-4 flex items-center gap-3.5"
              >
                <Loader2 className="w-5 h-5 text-blue-700 animate-spin shrink-0" aria-hidden="true" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Analyzing requirements and verifying source evidence...
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Extracting confirmed facts, flagging vague phrasing, checking missing
                    specifications, and ranking client questions.
                  </p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleLoadExample(EXAMPLE_INPUT)}
                  disabled={isAnalyzing}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4 text-blue-700" aria-hidden="true" />
                  <span>Example Input</span>
                </button>

                <button
                  type="button"
                  onClick={handleClear}
                  disabled={isAnalyzing || inputText.length === 0}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
                >
                  <Eraser className="w-4 h-4" aria-hidden="true" />
                  <span>Clear Input</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleAnalyze(false)}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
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

          {/* Privacy & Security Disclosure */}
          <div className="mt-6 rounded-xl border border-slate-200 bg-white px-5 py-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              <strong className="font-semibold text-slate-900">Privacy &amp; Evidence Policy:</strong>{" "}
              Your submitted text is sent over a secure backend route to an external AI
              provider solely to generate this session&apos;s analysis. Client requests are not
              stored permanently in a database, and every Confirmed requirement is verified
              verbatim against your original input.
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
