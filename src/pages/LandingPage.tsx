import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  FileDown,
  FileText,
  Gauge,
  HelpCircle,
  Layers,
  PenTool,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";

const PERSONAS = [
  {
    title: "Freelance Developers",
    detail: "Stop underquoting vague scope before writing a single line of code.",
    icon: Code2,
  },
  {
    title: "UI/UX Designers",
    detail: "Turn subjective feedback like \"modern\" into concrete reference criteria.",
    icon: PenTool,
  },
  {
    title: "Software Teams",
    detail: "Align product, engineering, and QA around verified facts and open risks.",
    icon: Layers,
  },
  {
    title: "Independent Consultants",
    detail: "Run structured discovery workshops backed by an 8-page client report.",
    icon: Briefcase,
  },
  {
    title: "Project Managers",
    detail: "Spot missing deadlines, budgets, and dependencies before sprint planning.",
    icon: ClipboardCheck,
  },
  {
    title: "Business Owners",
    detail: "Translate initial ideas into clear requirements any vendor can estimate.",
    icon: Users,
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Paste Client Request",
    body: "Drop in a raw client email, meeting transcript, or RFP note. BriefReady preserves every sentence verbatim as the ground truth.",
    meta: "Supports up to 8,000 characters",
  },
  {
    step: "02",
    title: "AI Analyzes Requirements",
    body: "Requirements are structured into Confirmed, Unclear, and Missing—accompanied by a 0–100 Health Score, Risk Analysis, and Complexity tier.",
    meta: "Backed by verbatim evidence checks",
  },
  {
    step: "03",
    title: "Identify Missing Information",
    body: "Review risk-ranked clarification questions for missing budget, launch timelines, payment gateways, and conflicting statements.",
    meta: "Edit, answer, and prioritize gaps",
  },
  {
    step: "04",
    title: "Generate Professional Brief",
    body: "Customize the 15-section project brief and deliverables checklist, then export a selectable multi-page PDF report for your client.",
    meta: "8-page executive PDF export",
  },
];

type PreviewTab = "triage" | "health" | "pdf";

export function LandingPage() {
  const prefersReduced = useReducedMotion();
  const [previewTab, setPreviewTab] = useState<PreviewTab>("triage");

  const scrollToFeatures = () => {
    document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
  };

  const revealProps = prefersReduced
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
      };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* 1. Navbar */}
      <Navbar />

      <main className="flex-1">
        {/* 2. Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-gradient-to-b from-slate-50 via-blue-50/30 to-white dark:from-slate-950 dark:via-slate-900/70 dark:to-slate-950">
          {/* Subtle animated gradient backdrop shapes */}
          <motion.div
            aria-hidden="true"
            animate={
              prefersReduced
                ? undefined
                : { y: [0, -10, 0], opacity: [0.45, 0.65, 0.45] }
            }
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-28 right-0 w-[480px] h-[480px] rounded-full bg-blue-100/60 dark:bg-blue-900/20 blur-3xl"
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Hero Copy */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex flex-col justify-center"
              >
                <p className="text-xs font-semibold tracking-wide text-blue-700 dark:text-blue-400 mb-3">
                  BriefReady · AI Project Brief Analyzer
                </p>

                <h1
                  className="font-display font-bold tracking-tight text-slate-900 dark:text-white text-balance leading-[1.06]"
                  style={{ fontSize: "clamp(2.25rem, 4vw, 3.65rem)" }}
                >
                  Stop Guessing. Start Building With Clarity.
                </h1>

                <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  Transform vague client requests into structured, actionable project briefs
                  with AI-powered requirement analysis, verbatim evidence verification, risk
                  scoring, and client-ready PDF reports.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <motion.div whileHover={prefersReduced ? undefined : { y: -1 }} whileTap={prefersReduced ? undefined : { scale: 0.98 }}>
                    <Link
                      to="/analyze"
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                    >
                      <span>Analyze Your Project</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </motion.div>

                  <button
                    type="button"
                    onClick={scrollToFeatures}
                    className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Explore Features
                  </button>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>Verbatim evidence verification</span>
                  <span aria-hidden="true">·</span>
                  <span>0–100 Health Score</span>
                  <span aria-hidden="true">·</span>
                  <span>8-page PDF Export Center</span>
                </div>
              </motion.div>

              {/* Visually Impressive Live-Style Dashboard Preview */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex"
              >
                <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg shadow-slate-200/50 dark:shadow-none overflow-hidden flex flex-col">
                  {/* Top Bar */}
                  <div className="px-5 py-3.5 bg-slate-900 dark:bg-slate-950 text-white flex items-center justify-between gap-4 border-b border-slate-800">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
                      <span className="text-xs font-semibold truncate">
                        Clothing Business E-Commerce Website
                      </span>
                    </div>
                    <span className="text-xs font-mono text-blue-300 whitespace-nowrap shrink-0">
                      Health 32/100 · Intermediate
                    </span>
                  </div>

                  {/* Client Request Snippet */}
                  <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Original Client Request
                    </p>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      “I need a{" "}
                      <mark className="bg-amber-100 dark:bg-amber-900/60 text-amber-950 dark:text-amber-200 px-1 rounded">
                        modern
                      </mark>{" "}
                      <mark className="bg-emerald-100 dark:bg-emerald-900/60 text-emerald-950 dark:text-emerald-200 px-1 rounded">
                        e-commerce website for my clothing business
                      </mark>
                      . It should be{" "}
                      <mark className="bg-amber-100 dark:bg-amber-900/60 text-amber-950 dark:text-amber-200 px-1 rounded">
                        fast and user-friendly
                      </mark>
                      . Complete it{" "}
                      <mark className="bg-amber-100 dark:bg-amber-900/60 text-amber-950 dark:text-amber-200 px-1 rounded">
                        as soon as possible
                      </mark>
                      .”
                    </p>
                  </div>

                  {/* 5-Metric Strip */}
                  <div className="grid grid-cols-5 border-b border-slate-200 dark:border-slate-800 divide-x divide-slate-200 dark:divide-slate-800">
                    <div className="px-3 py-3">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Total</p>
                      <p className="mt-0.5 text-base sm:text-lg font-display font-bold tabular-nums">
                        9
                      </p>
                    </div>
                    <div className="px-3 py-3">
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                        Confirmed
                      </p>
                      <p className="mt-0.5 text-base sm:text-lg font-display font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        2
                      </p>
                    </div>
                    <div className="px-3 py-3">
                      <p className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                        Unclear
                      </p>
                      <p className="mt-0.5 text-base sm:text-lg font-display font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                        3
                      </p>
                    </div>
                    <div className="px-3 py-3">
                      <p className="text-[11px] text-rose-700 dark:text-rose-400 font-medium">
                        Missing
                      </p>
                      <p className="mt-0.5 text-base sm:text-lg font-display font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                        4
                      </p>
                    </div>
                    <div className="px-3 py-3">
                      <p className="text-[11px] text-blue-700 dark:text-blue-400 font-medium">
                        Health
                      </p>
                      <p className="mt-0.5 text-base sm:text-lg font-display font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                        32
                      </p>
                    </div>
                  </div>

                  {/* Floating-Feel Preview Cards */}
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1">
                    <div className="px-5 py-3.5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <CheckCircle2
                            className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"
                            aria-hidden="true"
                          />
                          <p className="text-sm font-semibold">
                            E-commerce website · Clothing retail
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 pl-6">
                          Verified source quote · High confidence
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                        Confirmed
                      </span>
                    </div>

                    <div className="px-5 py-3.5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <AlertTriangle
                            className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0"
                            aria-hidden="true"
                          />
                          <p className="text-sm font-semibold">
                            Timeline: “as soon as possible”
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 pl-6">
                          Unbounded urgency blocks capacity planning.
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-amber-800 dark:text-amber-400 shrink-0">
                        Unclear · High
                      </span>
                    </div>

                    <div className="px-5 py-3.5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <AlertCircle
                            className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0"
                            aria-hidden="true"
                          />
                          <p className="text-sm font-semibold">
                            Payment methods, budget &amp; SKU count
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 pl-6">
                          Omitted specifications queued as prioritized client questions.
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-rose-700 dark:text-rose-400 shrink-0">
                        Missing · High
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 3. Trust and Benefits Section */}
        <motion.section
          {...revealProps}
          className="py-16 lg:py-20 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-blue-700 dark:text-blue-400 mb-2">
                Built For Software &amp; Creative Teams
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-balance">
                Clear requirements before contracts, estimates, or sprints.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {PERSONAS.map((persona) => {
                const Icon = persona.icon;
                return (
                  <div
                    key={persona.title}
                    className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 hover:border-blue-300 dark:hover:border-blue-800 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 text-slate-900 dark:text-white">
                      <Icon className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" aria-hidden="true" />
                      <h3 className="text-base font-display font-semibold">{persona.title}</h3>
                    </div>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {persona.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* 4. How It Works (4 Steps) */}
        <motion.section
          id="how-it-works"
          {...revealProps}
          className="py-16 lg:py-24 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-blue-700 dark:text-blue-400 mb-2">
                How It Works
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-balance">
                Four steps from vague client message to client-ready brief.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {HOW_IT_WORKS.map((item) => (
                <div
                  key={item.step}
                  className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between"
                >
                  <div>
                    <span className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
                      {item.step}
                    </span>
                    <h3 className="mt-3 text-lg font-display font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                  <p className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    {item.meta}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* 5. Features Section */}
        <motion.section
          id="features"
          {...revealProps}
          className="py-16 lg:py-24 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-blue-700 dark:text-blue-400 mb-2">
                Platform Capabilities
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-balance">
                Designed for evidence accuracy, risk visibility, and rapid handoff.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Marquee 1 */}
              <div className="md:col-span-2 p-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  <h3 className="text-lg font-display font-semibold">
                    Mandatory Verbatim Evidence Verification
                  </h3>
                </div>
                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  Every requirement marked Confirmed must match an exact quote inside the
                  client&apos;s original message. Our backend validates every citation and
                  automatically downgrades unsupported assumptions to Unclear.
                </p>
                <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Confirmed
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      Explicitly written in source text with verified quote.
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-amber-800 dark:text-amber-400">
                      Unclear
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      Subjective phrasing or conflicting statements flagged.
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                      Missing
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      Omitted budget, timeline, payments, or technical rules.
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 2 */}
              <div className="p-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5">
                    <Gauge className="w-5 h-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                    <h3 className="text-lg font-display font-semibold">
                      Project Health Score
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Indicative 0–100 clarity breakdown across scope, deadline, budget,
                    deliverables, and technical readiness.
                  </p>
                </div>
                <p className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  Includes complexity tier &amp; coverage charts
                </p>
              </div>

              {/* Card 3 */}
              <div className="p-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5">
                    <ShieldAlert className="w-5 h-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                    <h3 className="text-lg font-display font-semibold">
                      Risk Analysis &amp; Priority Matrix
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Identifies delivery risks, business impact, and resolution steps sorted
                    across High, Medium, and Low priorities.
                  </p>
                </div>
                <p className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  Paired with actionable AI recommendations
                </p>
              </div>

              {/* Marquee 4 */}
              <div className="md:col-span-2 p-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5">
                    <FileDown className="w-5 h-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                    <h3 className="text-lg font-display font-semibold">
                      15-Section Brief Editor &amp; 8-Page PDF Export Center
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                    Edit client questions, record client answers, update deliverables, refine
                    every brief section, and download a structured 8-page PDF report with
                    cover page, vector charts, evidence ledger, and running page numbers.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Reflects your latest edited brief &amp; checklist state
                  </span>
                  <Link
                    to="/analyze"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
                  >
                    <span>Try with Sample Brief</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* 6. Interactive Project Analysis Preview */}
        <motion.section
          {...revealProps}
          className="py-16 lg:py-24 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wide text-blue-700 dark:text-blue-400 mb-2">
                  Project Analysis Preview
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-balance">
                  Inspect how BriefReady organizes every discovery session.
                </h2>
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-slate-200/80 dark:bg-slate-800 rounded-lg self-start">
                {(
                  [
                    { id: "triage", label: "Requirement Triage" },
                    { id: "health", label: "Health & Risks" },
                    { id: "pdf", label: "8-Page PDF Outline" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPreviewTab(tab.id)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      previewTab === tab.id
                        ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
              {previewTab === "triage" && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Confirmed (Verbatim Verified)
                    </p>
                    <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
                      <p className="text-sm font-semibold">E-commerce website</p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        “I need a modern e-commerce website for my clothing business.”
                      </p>
                    </div>
                    <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
                      <p className="text-sm font-semibold">Clothing retail domain</p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        “for my clothing business.”
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-amber-800 dark:text-amber-400">
                      Unclear (Needs Alignment)
                    </p>
                    <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
                      <p className="text-sm font-semibold">Design style: “modern”</p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        Subjective visual goal without benchmark stores or brand guide.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
                      <p className="text-sm font-semibold">Timeline: “as soon as possible”</p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        No concrete launch date or phased milestone target.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                      Missing (Omitted Specs)
                    </p>
                    <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
                      <p className="text-sm font-semibold">Payment methods &amp; checkout</p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        High priority · Required for gateway &amp; tax architecture.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
                      <p className="text-sm font-semibold">Product count &amp; budget range</p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        High priority · Drives platform selection and SKU data model.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {previewTab === "health" && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                  <div className="md:col-span-5 space-y-3">
                    <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                      Indicative Clarity Assessment
                    </p>
                    <p className="text-4xl font-display font-bold tabular-nums">
                      32 <span className="text-lg font-normal text-slate-500">/ 100</span>
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Early Concept — High Ambiguity. Core storefront intent is clear, while
                      budget, launch date, catalog scale, and checkout rules require client
                      confirmation.
                    </p>
                  </div>
                  <div className="md:col-span-7 space-y-3">
                    {[
                      { label: "Requirement Completeness", val: 28 },
                      { label: "Scope Clarity", val: 38 },
                      { label: "Deadline Clarity", val: 15 },
                      { label: "Budget Clarity", val: 0 },
                    ].map((dim) => (
                      <div key={dim.label}>
                        <div className="flex justify-between text-xs font-medium mb-1">
                          <span>{dim.label}</span>
                          <span className="tabular-nums text-slate-500">{dim.val}/100</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-blue-700 dark:bg-blue-500 rounded-full"
                            style={{ width: `${Math.max(3, dim.val)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {previewTab === "pdf" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    "01. Cover Page",
                    "02. Executive Summary",
                    "03. Requirement Analysis",
                    "04. Confidence & Evidence",
                    "05. Risk Assessment",
                    "06. Project Insights",
                    "07. Client Questions",
                    "08. Deliverables & Brief",
                  ].map((page) => (
                    <div
                      key={page}
                      className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60"
                    >
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {page}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Selectable text, vector charts, headers &amp; page numbers
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.section>

        {/* 7. Why BriefReady Section */}
        <motion.section
          id="about"
          {...revealProps}
          className="py-16 lg:py-24 bg-white dark:bg-slate-950"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-wide text-blue-700 dark:text-blue-400 mb-2">
                  Why BriefReady
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-balance">
                  Honest discovery instead of optimistic guesswork.
                </h2>
                <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  Generic AI assistants happily invent features and pad briefs with
                  unconfirmed assumptions. BriefReady enforces strict separation between what
                  the client actually wrote and what still needs an answer.
                </p>
              </div>

              <div className="lg:col-span-7 divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                <div className="py-5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <p className="text-sm font-semibold">Zero Silent Assumptions</p>
                  <p className="sm:col-span-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    Missing budgets, deadlines, or payment methods are never filled in by
                    guesswork. Every gap is surfaced in the Missing list and Priority Matrix.
                  </p>
                </div>
                <div className="py-5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <p className="text-sm font-semibold">Contradiction Detection</p>
                  <p className="sm:col-span-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    Conflicting asks—such as a single-page site alongside separate pages for
                    every product—are caught immediately under Unclear with direct client
                    resolution questions.
                  </p>
                </div>
                <div className="py-5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <p className="text-sm font-semibold">Temporary Session Privacy</p>
                  <p className="sm:col-span-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    No mandatory sign-up or permanent database retention. Recent analyses stay
                    in your browser session history so you can switch or delete them anytime.
                  </p>
                </div>
              </div>
            </div>

            {/* 8. Final CTA */}
            <div className="mt-16 rounded-2xl bg-slate-900 dark:bg-slate-900 border border-slate-800 text-white px-6 py-10 sm:px-10 sm:py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-xl">
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-balance">
                  Ready to turn a vague client message into a validated brief?
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
                  Analyze your own project request or run the clothing store sample in seconds.
                </p>
              </div>
              <Link
                to="/analyze"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-slate-900 bg-white hover:bg-blue-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Analyze Your Project</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </motion.section>
      </main>

      {/* 9. Professional Footer */}
      <Footer />
    </div>
  );
}
