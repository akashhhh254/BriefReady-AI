import { Link } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  HelpCircle,
  ShieldCheck,
} from "lucide-react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";

export function LandingPage() {
  const scrollToHowItWorks = () => {
    document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Proposition */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-semibold tracking-wide text-blue-700 mb-4">
                  Evidence-First Requirement Analysis
                </p>

                <h1
                  className="font-display font-bold tracking-tight text-slate-900 text-balance leading-[1.08]"
                  style={{ fontSize: "clamp(2.25rem, 4vw, 3.5rem)" }}
                >
                  Turn Vague Ideas Into Clear Project Briefs.
                </h1>

                <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  Paste any raw client message or discovery note. BriefReady separates
                  explicitly <strong className="font-semibold text-slate-900">confirmed</strong>{" "}
                  requirements from{" "}
                  <strong className="font-semibold text-slate-900">unclear</strong>{" "}
                  assumptions and{" "}
                  <strong className="font-semibold text-slate-900">missing</strong>{" "}
                  specifications—verifying every quote against the original text.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    to="/analyze"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-slate-900 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                  >
                    <span>Analyze Your Project</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>

                  <button
                    type="button"
                    onClick={scrollToHowItWorks}
                    className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-slate-400 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    See How It Works
                  </button>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
                  <span>Zero fabricated requirements</span>
                  <span aria-hidden="true">·</span>
                  <span>Verbatim evidence verification</span>
                  <span aria-hidden="true">·</span>
                  <span>No account required</span>
                </div>
              </div>

              {/* Right Visual Preview of Analysis Dashboard */}
              <div className="lg:col-span-6 flex">
                <div className="w-full rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col">
                  {/* Mock Browser / Workspace Header */}
                  <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
                      <span className="text-xs font-semibold truncate">
                        Clothing Business E-Commerce Website
                      </span>
                    </div>
                    <span className="text-xs font-mono text-slate-300 whitespace-nowrap shrink-0">
                      Analysis Preview
                    </span>
                  </div>

                  {/* Client Input Excerpt */}
                  <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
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

                  {/* Summary Metrics */}
                  <div className="grid grid-cols-4 border-b border-slate-200 divide-x divide-slate-200 bg-white">
                    <div className="px-4 py-3">
                      <p className="text-xs text-slate-500">Total</p>
                      <p className="mt-0.5 text-lg font-display font-bold text-slate-900 tabular-nums">
                        9
                      </p>
                    </div>
                    <div className="px-4 py-3">
                      <p className="text-xs text-emerald-700 font-medium">Confirmed</p>
                      <p className="mt-0.5 text-lg font-display font-bold text-emerald-700 tabular-nums">
                        2
                      </p>
                    </div>
                    <div className="px-4 py-3">
                      <p className="text-xs text-amber-700 font-medium">Unclear</p>
                      <p className="mt-0.5 text-lg font-display font-bold text-amber-700 tabular-nums">
                        3
                      </p>
                    </div>
                    <div className="px-4 py-3">
                      <p className="text-xs text-rose-700 font-medium">Missing</p>
                      <p className="mt-0.5 text-lg font-display font-bold text-rose-700 tabular-nums">
                        4
                      </p>
                    </div>
                  </div>

                  {/* Extracted Rows */}
                  <div className="divide-y divide-slate-100 flex-1 bg-white">
                    <div className="px-5 py-3.5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <CheckCircle2
                            className="w-4 h-4 text-emerald-700 shrink-0"
                            aria-hidden="true"
                          />
                          <p className="text-sm font-semibold text-slate-900">
                            E-commerce website · Clothing retail
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 pl-6">
                          Evidence verified: “e-commerce website for my clothing business.”
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                        Confirmed
                      </span>
                    </div>

                    <div className="px-5 py-3.5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <AlertTriangle
                            className="w-4 h-4 text-amber-700 shrink-0"
                            aria-hidden="true"
                          />
                          <p className="text-sm font-semibold text-slate-900">
                            Timeline: “as soon as possible”
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 pl-6">
                          Subjective urgency without a launch date blocks estimation.
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-amber-800 whitespace-nowrap shrink-0">
                        Unclear · High
                      </span>
                    </div>

                    <div className="px-5 py-3.5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <AlertCircle
                            className="w-4 h-4 text-rose-700 shrink-0"
                            aria-hidden="true"
                          />
                          <p className="text-sm font-semibold text-slate-900">
                            Payment methods & product catalog size
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 pl-6">
                          Not mentioned — queued as High Priority client questions.
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-rose-700 whitespace-nowrap shrink-0">
                        Missing · High
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-16 lg:py-24 border-b border-slate-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
                How It Works
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 text-balance">
                Three structured stages from messy message to signed-off brief.
              </h2>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                Instead of guessing what a client meant, BriefReady audits every sentence
                before you write a proposal or estimate hours.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-mono font-semibold text-blue-700">01</p>
                  <h3 className="mt-3 text-lg font-display font-semibold text-slate-900">
                    Paste the Client Request
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Drop in an email, RFP summary, or chat transcript. BriefReady validates
                    the text and preserves the original wording as the single source of truth.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-200 text-xs text-slate-500">
                  Supports raw emails, notes & specs
                </div>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-mono font-semibold text-blue-700">02</p>
                  <h3 className="mt-3 text-lg font-display font-semibold text-slate-900">
                    Classify & Verify Evidence
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Requirements are separated into Confirmed, Unclear, and Missing. Our
                    server checks every Confirmed quote verbatim against your input—unsupported
                    claims are automatically downgraded.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-200 text-xs text-slate-500">
                  Strict anti-hallucination guardrails
                </div>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-mono font-semibold text-blue-700">03</p>
                  <h3 className="mt-3 text-lg font-display font-semibold text-slate-900">
                    Ask, Track & Export Brief
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Send risk-ranked clarification questions to your client, track expected
                    deliverables, and edit or download the structured final project brief.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-200 text-xs text-slate-500">
                  1-click copy & plain-text export
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section (Asymmetric Bento Grid) */}
        <section id="features" className="py-16 lg:py-24 border-b border-slate-200 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
                Core Capabilities
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 text-balance">
                Built to catch ambiguity and missing scope before development starts.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Marquee Card 1 */}
              <div className="md:col-span-2 p-7 rounded-xl border border-slate-200 bg-white">
                <div className="flex items-center gap-2.5 text-slate-900">
                  <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
                  <h3 className="text-lg font-display font-semibold">
                    Verbatim Evidence Verification
                  </h3>
                </div>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed max-w-2xl">
                  AI tools often invent features a client never asked for. BriefReady’s
                  validation endpoint verifies every Confirmed requirement’s evidence quote
                  directly against the original text—and automatically highlights matching
                  phrases in the Evidence View.
                </p>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-slate-100">
                  <div>
                    <p className="text-xs font-semibold text-emerald-700">Confirmed</p>
                    <p className="mt-1 text-xs text-slate-600">
                      Requires exact source quote present in the client request.
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-amber-800">Unclear</p>
                    <p className="mt-1 text-xs text-slate-600">
                      Flags subjective words (“modern”, “fast”) and contradictions.
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-rose-700">Missing</p>
                    <p className="mt-1 text-xs text-slate-600">
                      Identifies omitted budget, deadline, payments, and scale details.
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 2 */}
              <div className="p-7 rounded-xl border border-slate-200 bg-white flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5 text-slate-900">
                    <HelpCircle className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
                    <h3 className="text-lg font-display font-semibold">
                      Risk-Ranked Client Questions
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    Every gap becomes a concise, non-duplicate question sorted by High, Medium,
                    and Low risk impact—with context on why you’re asking.
                  </p>
                </div>
                <p className="mt-6 pt-4 border-t border-slate-100 text-xs font-medium text-slate-500">
                  Ready to copy into an email or Slack
                </p>
              </div>

              {/* Card 3 */}
              <div className="p-7 rounded-xl border border-slate-200 bg-white flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5 text-slate-900">
                    <ClipboardCheck className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
                    <h3 className="text-lg font-display font-semibold">
                      Interactive Deliverables Checklist
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    Convert extracted requirements into trackable deliverables with live
                    completion percentages and custom item support.
                  </p>
                </div>
                <p className="mt-6 pt-4 border-t border-slate-100 text-xs font-medium text-slate-500">
                  Syncs directly to your final brief
                </p>
              </div>

              {/* Marquee Card 4 */}
              <div className="md:col-span-2 p-7 rounded-xl border border-slate-200 bg-white flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5 text-slate-900">
                    <FileText className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
                    <h3 className="text-lg font-display font-semibold">
                      Editable 8-Section Project Brief
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed max-w-2xl">
                    Review, edit, and export a structured project brief covering Overview,
                    Objective, Confirmed Requirements, Items to Clarify, Missing Information,
                    Deliverables, Client Questions, and Risks. Copy individual sections or
                    download the entire brief as a clean text file.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-slate-500">
                    Confirmed facts stay strictly separated from open questions
                  </span>
                  <Link
                    to="/analyze"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
                  >
                    <span>Open Input Workspace</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits & About Section */}
        <section id="about" className="py-16 lg:py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
                  Why BriefReady
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 text-balance">
                  Fewer revision loops. Honest estimates from day one.
                </h2>
                <p className="mt-4 text-base text-slate-600 leading-relaxed">
                  Most software and agency delays start with an unexamined client message.
                  BriefReady gives product leads, freelancers, and solution architects a fast,
                  auditable intake step before committing to timelines or budgets.
                </p>
              </div>

              <div className="lg:col-span-7 divide-y divide-slate-200 border-t border-b border-slate-200">
                <div className="py-5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    Catch Contradictions Early
                  </p>
                  <p className="sm:col-span-2 text-sm text-slate-600 leading-relaxed">
                    Conflicting asks—like requesting a single-page site alongside individual
                    product pages—are flagged immediately as Unclear with targeted resolution
                    questions.
                  </p>
                </div>
                <div className="py-5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    Eliminate Silent Assumptions
                  </p>
                  <p className="sm:col-span-2 text-sm text-slate-600 leading-relaxed">
                    Budget, launch dates, payment gateways, and user roles are never guessed.
                    If the client didn’t write it, BriefReady lists it under Missing.
                  </p>
                </div>
                <div className="py-5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    Session-Only Privacy
                  </p>
                  <p className="sm:col-span-2 text-sm text-slate-600 leading-relaxed">
                    No sign-up, no database retention, and no API keys exposed in the browser.
                    Requests are analyzed securely on the backend and held only in temporary
                    session memory.
                  </p>
                </div>
              </div>
            </div>

            {/* Final Conversion Band */}
            <div className="mt-16 rounded-2xl bg-slate-900 text-white px-6 py-10 sm:px-10 sm:py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-xl">
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-balance">
                  Have a client message ready to review?
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
                  Paste your project request or test our sample clothing store brief in seconds.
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
        </section>
      </main>

      <Footer />
    </div>
  );
}
