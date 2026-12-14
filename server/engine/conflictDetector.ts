import type { ClientQuestion, RequirementItem, RiskItem, RiskLevel } from "../../src/shared/types.ts";
import type { ExtractionContext } from "./requirementExtractor.ts";
import { normalizeForMatch } from "./textProcessor.ts";

export interface ConflictDetectionOutput {
  unclearRequirements: RequirementItem[];
  risks: RiskItem[];
  questions: ClientQuestion[];
}

interface ConflictSpec {
  id: string;
  resolvedKey?: string;
  title: string;
  domain: string;
  sideA: RegExp[];
  sideB: RegExp[];
  priority: RiskLevel;
  riskScore: number;
  impactScore: number;
  explanation: string;
  impact: string;
  resolution: string;
  question: string;
  answerOptions: string[];
}

const CONFLICT_SPECS: ConflictSpec[] = [
  {
    id: "conflict-single-vs-per-product-pages",
    resolvedKey: "architecture-conflict-resolved",
    title: "Conflicting Page Architecture (Single-Page vs. Per-Product Pages)",
    domain: "Technical Constraints",
    sideA: [/\b(only one page|single page|single-page|one page website|1 page|one-pager)\b/i],
    sideB: [/\b(separate page for every product|page per product|individual product pages|dedicated page for each|multiple pages|multi-page)\b/i],
    priority: "high",
    riskScore: 94,
    impactScore: 95,
    explanation:
      "The client simultaneously requested a single-page site and separate individual pages for every product, which are mutually exclusive routing architectures.",
    impact:
      "Prevents accurate sitemap sizing, SEO URL planning, navigation design, and effort estimation.",
    resolution:
      "Confirm whether product details should open as quick-view modals on one page or use dedicated multi-page product routes.",
    question:
      "Should the site be strictly one single page (using product modals/drawers), or use a multi-page storefront with dedicated URLs for each product?",
    answerOptions: [
      "Multi-page storefront with dedicated product URLs (Recommended for SEO)",
      "Single landing page with quick-view product modals",
      "Hybrid: single main landing page + separate checkout/product detail pages",
    ],
  },
  {
    id: "conflict-public-vs-restricted-access",
    resolvedKey: "access-conflict-resolved",
    title: "Conflicting Access Model (Public vs. Approved-Users-Only)",
    domain: "Security & Auth",
    sideA: [/\b(public|open to everyone|open access|anyone can access|no login required|publicly accessible)\b/i],
    sideB: [/\b(restrict access to approved users|approved users only|invite-only|invite only|private access|members only|authenticated users only|admin approval)\b/i],
    priority: "high",
    riskScore: 92,
    impactScore: 92,
    explanation:
      "The request asks for the application to be public while also restricting access exclusively to approved users.",
    impact:
      "Changes authentication architecture, onboarding approval workflows, SEO indexing, and data access policies.",
    resolution:
      "Define which pages or views are publicly visible (e.g., marketing home) versus gated behind account approval.",
    question:
      "Which parts of the application should be open to the public, and which features require admin-approved user login?",
    answerOptions: [
      "Public marketing/catalog pages + approved-user login for dashboard/checkout",
      "Entire application gated behind invite/approval-only login",
      "Fully public application with optional user accounts",
    ],
  },
  {
    id: "conflict-low-budget-vs-enterprise",
    resolvedKey: "budget",
    title: "Scope vs. Budget Mismatch (Low Budget vs. Enterprise Scope)",
    domain: "Budget",
    sideA: [/\b(low budget|keep the budget low|minimal budget|cheap|very small budget|low cost|tight budget|\$\s?[1-9]\d{2}\b)\b/i],
    sideB: [/\b(every advanced enterprise feature|enterprise features|enterprise-grade|all advanced features|full erp|multi-tenant|native ios and android and web|custom ai)\b/i],
    priority: "high",
    riskScore: 95,
    impactScore: 96,
    explanation:
      "The client requests low/minimal budget constraints alongside broad enterprise-level features, creating a severe feasibility mismatch.",
    impact:
      "High probability of budget overrun, expectation mismatch, or incomplete delivery unless MVP scope is prioritized.",
    resolution:
      "Establish a realistic MVP feature subset for Phase 1 or align the budget to match enterprise engineering scope.",
    question:
      "Given a constrained initial budget, which 3-5 core features belong in Phase 1 MVP, and what can move to Phase 2?",
    answerOptions: [
      "Prioritize lean Phase 1 MVP within current budget and defer advanced features",
      "Increase budget allocation to support full enterprise scope",
      "Start with a discovery & clickable prototype phase first",
    ],
  },
  {
    id: "conflict-asap-vs-large-scope",
    resolvedKey: "timeline",
    title: "Timeline vs. Complexity Tension (Urgent Delivery vs. Broad Scope)",
    domain: "Timeline & Deadlines",
    sideA: [/\b(as soon as possible|asap|few days|this week|within 1 week|immediately|overnight)\b/i],
    sideB: [/\b(e-commerce|marketplace|management system|enterprise|mobile app|ios and android|custom integrations|payment|admin dashboard)\b/i],
    priority: "high",
    riskScore: 86,
    impactScore: 88,
    explanation:
      "Urgent/immediate delivery expectations conflict with multi-module system scope (payments, admin panels, or multi-platform apps).",
    impact:
      "Rushing complex integrations risks security bugs, incomplete QA, and missed launch dates.",
    resolution:
      "Agree on a realistic launch milestone or split launch into a rapid Phase 1 release plus fast-follow enhancements.",
    question:
      "What is your target launch window, and would you prefer a phased MVP launch if full scope exceeds a fast-track timeline?",
    answerOptions: [
      "2-4 weeks (Lean MVP using standard templates/services)",
      "4-8 weeks (Custom storefront/app core)",
      "8-12+ weeks (Full custom scope with integrations)",
    ],
  },
];

function findFirstMatchSentence(sentences: string[], patterns: RegExp[]): string | null {
  for (const s of sentences) {
    if (patterns.some((p) => p.test(s))) return s;
  }
  return null;
}

export function detectConflicts(
  originalInput: string,
  ctx: ExtractionContext
): ConflictDetectionOutput {
  const unclearRequirements: RequirementItem[] = [];
  const risks: RiskItem[] = [];
  const questions: ClientQuestion[] = [];
  const normAll = normalizeForMatch(originalInput);

  let seq = 1;
  for (const spec of CONFLICT_SPECS) {
    if (spec.resolvedKey && ctx.coveredTopics.has(spec.resolvedKey)) {
      continue;
    }

    const hitA = spec.sideA.some((p) => p.test(normAll));
    const hitB = spec.sideB.some((p) => p.test(normAll));
    if (!hitA || !hitB) continue;

    const sentA = findFirstMatchSentence(ctx.sentences, spec.sideA);
    const sentB = findFirstMatchSentence(ctx.sentences, spec.sideB);
    const evidenceQuote =
      sentA && sentB && sentA !== sentB
        ? sentA
        : sentA || sentB || ctx.sentences[0] || null;

    const secondQuoteNote =
      sentA && sentB && sentA !== sentB
        ? ` Conflicting statement: "${sentB}"`
        : "";

    unclearRequirements.push({
      id: `req-conflict-${seq}`,
      name: spec.title,
      domain: spec.domain,
      category: "unclear",
      description: `${spec.explanation}${secondQuoteNote}`,
      evidence: evidenceQuote,
      confidence: "high",
      priority: spec.priority,
      riskLevel: spec.priority,
      riskScore: spec.riskScore,
      impactScore: spec.impactScore,
      reason: `${spec.explanation} ${spec.impact}`,
      recommendedClarification: spec.resolution,
      evidenceVerified: Boolean(evidenceQuote),
      source: "original-request",
    });

    risks.push({
      id: `risk-conflict-${seq}`,
      title: spec.title,
      explanation: `${spec.explanation}${secondQuoteNote}`,
      impact: spec.impact,
      priority: spec.priority,
      riskScore: spec.riskScore,
      impactScore: spec.impactScore,
      suggestedResolution: spec.resolution,
    });

    questions.push({
      id: `q-conflict-${seq}`,
      question: spec.question,
      relatedRequirement: spec.title,
      reason: spec.explanation,
      priority: spec.priority,
      suggestedAnswerType: "select",
      answerOptions: spec.answerOptions,
      answer: "",
    });

    seq += 1;
  }

  return { unclearRequirements, risks, questions };
}
