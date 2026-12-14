import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Cpu,
  FileDown,
  FileEdit,
  FileText,
  Gauge,
  HelpCircle,
  Layers,
  ListChecks,
  Mail,
  PenTool,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { useBrief } from "../context/BriefContext";

const TARGET_USERS = [
  {
    title: "Freelancers",
    detail: "Protect solo projects from scope creep with documented requirements before starting.",
    icon: UserCheck,
  },
  {
    title: "Developers",
    detail: "Identify missing technical constraints, integrations, and performance targets early.",
    icon: Code2,
  },
  {
    title: "Designers",
    detail: "Turn subjective feedback like \"modern\" into concrete UX scope and page inventories.",
    icon: PenTool,
  },
  {
    title: "Software Teams",
    detail: "Align product, engineering, and QA around verified client facts and open risks.",
    icon: Layers,
  },
  {
    title: "Consultants",
    detail: "Run structured discovery sessions backed by an audit-ready PDF client report.",
    icon: Briefcase,
  },
  {
    title: "Project Managers",
    detail: "Catch omitted budgets, launch deadlines, and conflicting asks before sprint kickoff.",
    icon: ClipboardCheck,
  },
  {
    title: "Business Owners",
    detail: "Translate initial project ideas into structured specifications any team can estimate.",
    icon: Users,
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Paste Client Request",
    detail: "Drop in a raw email, chat message, or discovery note up to 8,000 characters.",
  },
  {
    step: "02",
    title: "Engine Analyzes Context",
    detail: "Identifies project type, business domain, complexity tier, and core project intent.",
  },
  {
    step: "03",
    title: "Extract Requirements",
    detail: "Breaks unstructured client prose into distinct, atomic specification items.",
  },
  {
    step: "04",
    title: "Classify Requirements",
    detail: "Separates Confirmed facts from Unclear asks and verifies source quotes verbatim.",
  },
  {
    step: "05",
    title: "Identify Missing Info",
    detail: "Surfaces critical omissions such as budget, deadline, payments, and security.",
  },
  {
    step: "06",
    title: "Generate Questions",
    detail: "Builds priority-ranked clarification questions ready to send to the client.",
  },
  {
    step: "07",
    title: "Create Final Brief",
    detail: "Populates an editable 14-section brief and live deliverables checklist.",
  },
  {
    step: "08",
    title: "Download Professional PDF",
    detail: "Exports a clean, multi-page executive PDF report reflecting your latest edits.",
  },
];

const FEATURE_CARDS = [
  {
    title: "Automated Requirement Extraction",
    desc: "Parses messy client messages into clear functional, technical, and business items.",
    icon: Cpu,
  },
  {
    title: "Confirmed / Unclear / Missing Classification",
    desc: "Divides every requirement into three strict buckets so nothing is assumed.",
    icon: ListChecks,
  },
  {
    title: "Evidence Verification",
    desc: "Checks every Confirmed quote verbatim against the original input on the backend.",
    icon: ShieldCheck,
  },
  {
    title: "Smart Client Questions",
    desc: "Generates prioritized, editable discovery questions with optional answer tracking.",
    icon: HelpCircle,
  },
  {
    title: "Risk Detection",
    desc: "Flags ambiguity, timeline pressure, and missing dependencies with mitigation steps.",
    icon: ShieldAlert,
  },
  {
    title: "Project Health Score",
    desc: "Scores brief readiness from 0–100 across 6 dimensions including scope, timeline, and budget.",
    icon: Gauge,
  },
  {
    title: "Requirement Coverage",
    desc: "Visualizes confirmed vs. unclear vs. missing balance and project complexity tier.",
    icon: BarChart3,
  },
  {
    title: "Deliverables Checklist",
    desc: "Interactive task checklist with progress tracking, custom items, and status filters.",
    icon: ClipboardCheck,
  },
  {
    title: "Editable Project Brief",
    desc: "Refine all 14 brief sections with live preview, section copy, and full-brief export.",
    icon: FileEdit,
  },
  {
    title: "Professional PDF Export",
    desc: "Produces a clean, selectable multi-page executive PDF with vector charts and tables.",
    icon: FileDown,
  },
];

const FUTURE_POSSIBILITIES = [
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

type PreviewTab = "triage" | "health" | "pdf";

export function LandingPage() {
  const prefersReduced = useReducedMotion();
  const { showToast } = useBrief();
  const [previewTab, setPreviewTab] = useState<PreviewTab>("triage");

  // Contact form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const scrollToHowItWorks = () => {
    document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      showToast("Please complete your name, email, and message.", "error");
      return;
    }
    setContactSubmitted(true);
    showToast("Thank you! Your inquiry note has been recorded.", "success");
    setContactName("");
    setContactEmail("");
    setContactMessage("");
  };

  const revealProps = prefersReduced
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.12 },
        transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
      };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-blue-50/70 via-white to-white">
          <motion.div
            aria-hidden="true"
            animate={
              prefersReduced
                ? undefined
                : { y: [0, -10, 0], opacity: [0.5, 0.75, 0.5] }
            }
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-28 right-0 w-[520px] h-[520px] rounded-full bg-blue-100/70 blur-3xl"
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
                <p className="text-xs font-semibold tracking-wide text-blue-700 mb-3">
                  BriefReady · Independent Project Brief Analyzer
                </p>

                <h1
                  className="font-display font-bold tracking-tight text-slate-900 text-balance leading-[1.06]"
                  style={{ fontSize: "clamp(2.25rem, 4vw, 3.6rem)" }}
                >
                  Turn Your Ideas Into Clear Project Briefs.
                </h1>

                <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  Transform vague client requests into structured requirements, identify
                  missing information, eliminate confusion, and generate professional project
                  briefs with an independent, zero-API-key analysis engine.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <motion.div
                    whileHover={prefersReduced ? undefined : { y: -1 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                  >
                    <Link
                      to="/workspace/new"
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                    >
                      <span>Enter BriefReady</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </motion.div>

                  <button
                    type="button"
                    onClick={scrollToHowItWorks}
                    className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-blue-400 hover:text-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Explore How It Works
                  </button>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
                  <span>Verbatim evidence verification</span>
                  <span aria-hidden="true">·</span>
                  <span>0–100 Project Health Score</span>
                  <span aria-hidden="true">·</span>
                  <span>Multi-page PDF Export Center</span>
                </div>
              </motion.div>

              {/* Custom Light-Theme Dashboard Preview */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex"
              >
                <div className="w-full rounded-2xl border border-slate-200 bg-white shadow-xl shadow-blue-900/5 overflow-hidden flex flex-col">
                  {/* Light Executive Header Bar */}
                  <div className="px-5 py-3.5 bg-blue-50/90 border-b border-blue-100 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                      <span className="text-xs font-semibold text-slate-900 truncate">
                        Clothing Business E-Commerce Website
                      </span>
                    </div>
                    <span className="text-xs font-mono font-semibold text-blue-700 whitespace-nowrap shrink-0">
                      Health 32/100 · Intermediate
                    </span>
                  </div>

                  {/* Client Request Snippet */}
                  <div className="px-5 py-3.5 bg-slate-50/70 border-b border-slate-200">
                    <p className="text-xs font-medium text-slate-500 mb-1">
                      Original Client Request
                    </p>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      “I need a{" "}
                      <mark className="bg-amber-100 text-amber-950 px-1 rounded">
                        modern
                      </mark>{" "}
                      <mark className="bg-emerald-100 text-emerald-950 px-1 rounded">
                        e-commerce website for my clothing business
                      </mark>
                      . It should be{" "}
                      <mark className="bg-amber-100 text-amber-950 px-1 rounded">
                        fast and user-friendly
                      </mark>
                      . Complete it{" "}
                      <mark className="bg-amber-100 text-amber-950 px-1 rounded">
                        as soon as possible
                      </mark>
                      .”
                    </p>
                  </div>

                  {/* 5-Metric Strip */}
                  <div className="grid grid-cols-5 border-b border-slate-200 divide-x divide-slate-200 bg-white">
                    <div className="px-3 py-3">
                      <p className="text-[11px] text-slate-500">Total</p>
                      <p className="mt-0.5 text-base sm:text-lg font-display font-bold tabular-nums text-slate-900">
                        9
                      </p>
                    </div>
                    <div className="px-3 py-3">
                      <p className="text-[11px] text-emerald-700 font-medium">Confirmed</p>
                      <p className="mt-0.5 text-base sm:text-lg font-display font-bold text-emerald-700 tabular-nums">
                        2
                      </p>
                    </div>
                    <div className="px-3 py-3">
                      <p className="text-[11px] text-amber-700 font-medium">Unclear</p>
                      <p className="mt-0.5 text-base sm:text-lg font-display font-bold text-amber-700 tabular-nums">
                        3
                      </p>
                    </div>
                    <div className="px-3 py-3">
                      <p className="text-[11px] text-rose-700 font-medium">Missing</p>
                      <p className="mt-0.5 text-base sm:text-lg font-display font-bold text-rose-700 tabular-nums">
                        4
                      </p>
                    </div>
                    <div className="px-3 py-3">
                      <p className="text-[11px] text-blue-700 font-medium">Health</p>
                      <p className="mt-0.5 text-base sm:text-lg font-display font-bold text-blue-700 tabular-nums">
                        32
                      </p>
                    </div>
                  </div>

                  {/* Preview Requirement Cards */}
                  <div className="divide-y divide-slate-100 flex-1 bg-white">
                    <div className="px-5 py-3.5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                          <p className="text-sm font-semibold text-slate-900">
                            E-commerce website · Clothing retail
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 pl-6">
                          Verified verbatim quote · High confidence
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-emerald-700 shrink-0">
                        Confirmed
                      </span>
                    </div>

                    <div className="px-5 py-3.5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                          <p className="text-sm font-semibold text-slate-900">
                            Timeline: “as soon as possible”
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 pl-6">
                          Unbounded urgency blocks sprint and milestone planning.
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-amber-800 shrink-0">
                        Unclear · High
                      </span>
                    </div>

                    <div className="px-5 py-3.5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />
                          <p className="text-sm font-semibold text-slate-900">
                            Payment methods, budget &amp; SKU count
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 pl-6">
                          Omitted details queued as prioritized client clarification questions.
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-rose-700 shrink-0">
                        Missing · High
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* About BriefReady Section */}
        <motion.section
          id="about"
          {...revealProps}
          className="py-16 lg:py-20 border-b border-slate-200 bg-white"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
                  About BriefReady
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 text-balance">
                  Turn unstructured client notes into a reliable project foundation.
                </h2>
                <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Clients rarely send complete specifications. They describe high-level ideas,
                  subjective design goals, or urgent timelines while leaving out budget,
                  integrations, and technical scope.
                </p>
                <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                  BriefReady was created to bridge that gap. Using an independent NLP and
                  rule-based analysis engine paired with strict verbatim evidence verification,
                  it separates confirmed client statements from guesswork—making discovery
                  faster, clearer, and reliable with zero external AI dependencies.
                </p>
              </div>

              <div className="lg:col-span-7">
                <p className="text-xs font-semibold tracking-wide text-slate-500 mb-4">
                  Who BriefReady Is Built For
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {TARGET_USERS.map((user) => {
                    const Icon = user.icon;
                    return (
                      <div
                        key={user.title}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:border-blue-300 hover:bg-blue-50/30 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 text-slate-900">
                          <Icon className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                          <h3 className="text-sm font-display font-semibold">{user.title}</h3>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                          {user.detail}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* How It Works (8-Step Workflow) */}
        <motion.section
          id="how-it-works"
          {...revealProps}
          className="py-16 lg:py-24 border-b border-slate-200 bg-slate-50"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
                How It Works
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 text-balance">
                Eight guided steps from vague request to executive PDF report.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs hover:border-blue-300 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-block text-xs font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded px-2 py-0.5">
                      Step {item.step}
                    </span>
                    <h3 className="mt-3 text-base font-display font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Features Section (10 Feature Cards) */}
        <motion.section
          id="features"
          {...revealProps}
          className="py-16 lg:py-24 border-b border-slate-200 bg-white"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
                Core Features
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 text-balance">
                Everything needed to clarify scope, catch risks, and deliver clear briefs.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
              {FEATURE_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-blue-300 hover:shadow-sm transition-all flex flex-col gap-3"
                  >
                    <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-display font-bold text-slate-900 leading-snug">
                        {card.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* Interactive Analysis Preview */}
        <motion.section
          {...revealProps}
          className="py-16 lg:py-20 border-b border-slate-200 bg-slate-50"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
                  Live Workspace Preview
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 text-balance">
                  Inspect how BriefReady organizes every discovery session.
                </h2>
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg self-start">
                {(
                  [
                    { id: "triage", label: "Requirement Triage" },
                    { id: "health", label: "Health & Risks" },
                    { id: "pdf", label: "PDF Report Outline" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPreviewTab(tab.id)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      previewTab === tab.id
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
              {previewTab === "triage" && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-emerald-700">
                      Confirmed (Verbatim Verified)
                    </p>
                    <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70">
                      <p className="text-sm font-semibold text-slate-900">E-commerce website</p>
                      <p className="mt-1 text-xs text-slate-600">
                        “I need a modern e-commerce website for my clothing business.”
                      </p>
                    </div>
                    <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70">
                      <p className="text-sm font-semibold text-slate-900">Clothing retail domain</p>
                      <p className="mt-1 text-xs text-slate-600">
                        “for my clothing business.”
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-amber-800">
                      Unclear (Needs Alignment)
                    </p>
                    <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70">
                      <p className="text-sm font-semibold text-slate-900">Design style: “modern”</p>
                      <p className="mt-1 text-xs text-slate-600">
                        Subjective visual goal without benchmark stores or brand guide.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70">
                      <p className="text-sm font-semibold text-slate-900">Timeline: “as soon as possible”</p>
                      <p className="mt-1 text-xs text-slate-600">
                        No concrete launch date or phased milestone target.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-rose-700">
                      Missing (Omitted Specs)
                    </p>
                    <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70">
                      <p className="text-sm font-semibold text-slate-900">Payment methods &amp; checkout</p>
                      <p className="mt-1 text-xs text-slate-600">
                        High priority · Required for gateway &amp; tax architecture.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70">
                      <p className="text-sm font-semibold text-slate-900">Product count &amp; budget range</p>
                      <p className="mt-1 text-xs text-slate-600">
                        High priority · Drives platform selection and SKU data model.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {previewTab === "health" && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                  <div className="md:col-span-5 space-y-3">
                    <p className="text-xs font-semibold text-blue-700">
                      Indicative Clarity Assessment
                    </p>
                    <p className="text-4xl font-display font-bold tabular-nums text-slate-900">
                      32 <span className="text-lg font-normal text-slate-500">/ 100</span>
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">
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
                        <div className="flex justify-between text-xs font-medium mb-1 text-slate-700">
                          <span>{dim.label}</span>
                          <span className="tabular-nums text-slate-500">{dim.val}/100</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-blue-700 rounded-full"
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
                    "Cover, Summary & Overview",
                    "Original Request & Health Breakdown",
                    "Confirmed, Unclear & Missing Specs",
                    "Confidence & Verbatim Evidence Ledger",
                    "Risk Assessment & Priority Matrix",
                    "Requirement Coverage & Complexity",
                    "Client Clarification Questions",
                    "Deliverables Checklist & Final Brief",
                  ].map((section, idx) => (
                    <div
                      key={section}
                      className="p-4 rounded-lg border border-slate-200 bg-slate-50/70"
                    >
                      <p className="text-xs font-mono font-semibold text-blue-700">
                        Section {String(idx + 1).padStart(2, "0")}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">{section}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Selectable text, vector charts, headers &amp; running page numbers
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.section>

        {/* Why Choose BriefReady? */}
        <motion.section
          {...revealProps}
          className="py-16 lg:py-20 border-b border-slate-200 bg-white"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
                  Why Choose BriefReady?
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 text-balance">
                  Honest discovery instead of optimistic guesswork.
                </h2>
                <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Generic text generators happily invent features and mark assumptions as
                  facts. BriefReady enforces strict separation between what the client wrote
                  and what still needs verification.
                </p>
              </div>

              <div className="lg:col-span-7 divide-y divide-slate-200 border-t border-b border-slate-200">
                <div className="py-5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <p className="text-sm font-semibold text-slate-900">Zero Silent Assumptions</p>
                  <p className="sm:col-span-2 text-sm text-slate-600 leading-relaxed">
                    Missing budgets, deadlines, or payment integrations are never filled in by
                    guesswork. Every omission appears in Missing Requirements and Client Questions.
                  </p>
                </div>
                <div className="py-5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <p className="text-sm font-semibold text-slate-900">Contradiction Detection</p>
                  <p className="sm:col-span-2 text-sm text-slate-600 leading-relaxed">
                    Conflicting asks—such as requesting a single-page site alongside individual
                    pages for every product—are flagged under Unclear with alignment questions.
                  </p>
                </div>
                <div className="py-5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <p className="text-sm font-semibold text-slate-900">Temporary Session Privacy</p>
                  <p className="sm:col-span-2 text-sm text-slate-600 leading-relaxed">
                    No mandatory sign-up or permanent server retention. Analyses remain strictly
                    in your active browser session so you stay in control.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Future Possibilities (Coming Soon) */}
        <motion.section
          id="future-possibilities"
          {...revealProps}
          className="py-16 lg:py-20 border-b border-slate-200 bg-slate-50"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
                  Future Possibilities · Product Roadmap
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 text-balance">
                  Planned capabilities designed to extend BriefReady.
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  The modules below are upcoming roadmap concepts marked Coming Soon and are not
                  active in the current workspace release.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200 self-start sm:self-auto shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                Coming Soon Roadmap
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {FUTURE_POSSIBILITIES.map((title, idx) => (
                <div
                  key={title}
                  className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-slate-400">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                      Coming Soon
                    </span>
                  </div>
                  <p className="text-sm font-display font-semibold text-slate-900 leading-snug">
                    {title}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Contact & Final CTA */}
        <motion.section
          id="contact"
          {...revealProps}
          className="py-16 lg:py-24 bg-white"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
                  Contact BriefReady
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900">
                  Questions, feedback, or team workflow requests?
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Share feedback on requirement classification, PDF report formatting, or
                  planned roadmap modules.
                </p>
                <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-start gap-3">
                  <Mail className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="text-xs sm:text-sm text-slate-600">
                    <p className="font-semibold text-slate-900">Product Inquiries</p>
                    <p className="mt-0.5">hello@briefready.app · MVP Discovery Edition</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <form
                  onSubmit={handleContactSubmit}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 sm:p-8 space-y-4"
                >
                  {contactSubmitted && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 flex items-center gap-2.5 text-sm text-emerald-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                      <span>
                        Message noted! Feel free to jump straight into the workspace anytime.
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Alex Morgan"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Work Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="alex@studio.com"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={3}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Tell us about your team or feature feedback..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Send Message</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Final CTA (Light Executive Blue Banner) */}
            <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-indigo-50/70 to-blue-50 px-6 py-10 sm:px-10 sm:py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-xl">
                <p className="text-xs font-semibold tracking-wide text-blue-700 mb-1">
                  Get Started Today
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 text-balance">
                  Ready to Build With Clarity?
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Paste your client&apos;s project request and generate a verified brief in
                  seconds—no login required.
                </p>
              </div>
              <Link
                to="/workspace/new"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl shadow-sm transition-colors whitespace-nowrap shrink-0"
              >
                <span>Start Your First Analysis</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </motion.section>
      </main>

      <Footer />
    </div>
  );
}
