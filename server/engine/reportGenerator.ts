import type {
  ClientAnswerInput,
  ClientQuestion,
  ComplexityLevel,
  DeliverableItem,
  FinalBriefSections,
  ProjectComplexity,
  ProjectHealthScore,
  RecommendationItem,
  RequirementItem,
  RiskItem,
} from "../../src/shared/types.ts";
import type { ExtractionContext, ProjectTypeKey } from "./requirementExtractor.ts";

function buildProjectTitle(ctx: ExtractionContext): string {
  if (ctx.businessDomain) {
    const cleanDomain = ctx.businessDomain.replace(/\s+Domain$/i, "").trim();
    if (ctx.projectType === "ecommerce") {
      return `${cleanDomain} E-Commerce Platform`;
    }
    return `${cleanDomain} — ${ctx.projectTypeLabel}`;
  }
  return ctx.projectTypeLabel;
}

export function estimateComplexity(
  ctx: ExtractionContext,
  requirements: RequirementItem[],
  conflictCount: number
): ProjectComplexity {
  const confirmedCount = requirements.filter((r) => r.category === "confirmed").length;
  const integrationSignals = [
    "payment-integration",
    "integrations-third-party",
    "inventory-orders",
    "rbac-roles",
    "platform-ios-android",
    "security-compliance",
    "analytics-reporting",
  ].filter((k) => ctx.coveredTopics.has(k)).length;

  let level: ComplexityLevel = "Basic";
  if (
    integrationSignals >= 3 ||
    ctx.projectType === "ai-project" ||
    ctx.projectType === "management-system" ||
    ctx.projectType === "saas-web" ||
    confirmedCount >= 7 ||
    conflictCount >= 2
  ) {
    level = "Advanced";
  } else if (
    integrationSignals >= 1 ||
    ctx.projectType === "ecommerce" ||
    ctx.projectType === "mobile-app" ||
    confirmedCount >= 3 ||
    conflictCount >= 1
  ) {
    level = "Intermediate";
  }

  const factors: string[] = [
    `Project classification: ${ctx.projectTypeLabel} (${confirmedCount} confirmed specification items).`,
    integrationSignals > 0
      ? `${integrationSignals} architectural/integration driver(s) identified (auth, payments, roles, or external APIs).`
      : "No complex third-party integrations confirmed yet; scope sizing depends on client answers.",
    conflictCount > 0
      ? `${conflictCount} conflicting statement(s) increase architectural uncertainty until aligned.`
      : "Indicative tier only — not a fixed-hour engineering quote until missing specs are confirmed.",
  ];

  const summary =
    level === "Advanced"
      ? "Multi-module architecture with elevated integration, role, or conflict-resolution complexity (indicative tier—not a precise cost/hour estimate)."
      : level === "Intermediate"
        ? "Structured multi-workflow build requiring storefront/account/integration clarity before final estimation."
        : "Focused single-surface build with straightforward scope once missing commercial constraints are confirmed.";

  return { level, summary, factors };
}

const DELIVERABLES_BY_TYPE: Record<ProjectTypeKey, Array<{ name: string; description: string }>> = {
  ecommerce: [
    {
      name: "Discovery Sign-Off & Sitemap Specification",
      description: "Confirmed page hierarchy, product categories, and shipping/tax rules.",
    },
    {
      name: "Responsive Storefront UI & Product Catalog",
      description: "Mobile-responsive store layout, catalog filtering, and product detail views.",
    },
    {
      name: "Shopping Cart, Checkout & Payment Integration",
      description: "Verified checkout flow integrated with confirmed payment gateways.",
    },
    {
      name: "Order & Inventory Admin Panel",
      description: "Management interface for product updates, stock tracking, and order statuses.",
    },
    {
      name: "QA Testing, Security Check & Production Launch",
      description: "Cross-browser checkout QA, SSL configuration, and live deployment handoff.",
    },
  ],
  portfolio: [
    {
      name: "Sitemap & Visual Direction Sign-Off",
      description: "Confirmed page list, brand palette, and reference benchmarks.",
    },
    {
      name: "Responsive Portfolio & Case Study Pages",
      description: "Showcase gallery, project detail views, and mobile optimization.",
    },
    {
      name: "Contact & Lead Capture Integration",
      description: "Working inquiry form with validation and email delivery notifications.",
    },
    {
      name: "SEO Metadata & Production Deployment",
      description: "OpenGraph tags, performance verification, and custom domain launch.",
    },
  ],
  "mobile-app": [
    {
      name: "Platform Architecture & Wireframe Specification",
      description: "Confirmed iOS/Android target strategy and core screen navigation flows.",
    },
    {
      name: "Authentication & Core Mobile Screens",
      description: "User sign-in flow and primary mobile feature views.",
    },
    {
      name: "Backend API & Notification Integration",
      description: "Connected API endpoints, data persistence, and push notification handling.",
    },
    {
      name: "Device QA & App Store / Play Store Submission",
      description: "Real-device testing and store release build preparation.",
    },
  ],
  "management-system": [
    {
      name: "Data Model & Role Permission Matrix",
      description: "Confirmed entities, user roles, and access-control boundaries.",
    },
    {
      name: "Authentication & Operational Dashboard UI",
      description: "Secure login and structured management workspace for daily workflows.",
    },
    {
      name: "Reporting, Filtering & Export Capabilities",
      description: "Searchable data tables and CSV/PDF reporting views.",
    },
    {
      name: "UAT Verification & Production Deployment",
      description: "End-to-end validation with stakeholder sign-off and deployment docs.",
    },
  ],
  "ai-project": [
    {
      name: "Input/Output Schema & Data Privacy Specification",
      description: "Defined structured payloads, validation rules, and data handling policies.",
    },
    {
      name: "Core Processing Pipeline & Validation Layer",
      description: "Deterministic or model-driven processing engine with error handling.",
    },
    {
      name: "Review Dashboard & Export Workflow",
      description: "Interactive UI for reviewing outputs, overrides, and structured exports.",
    },
    {
      name: "Automated Verification Suite & Deployment",
      description: "Regression test cases and live production configuration.",
    },
  ],
  "saas-web": [
    {
      name: "Product Scope & Multi-User Architecture Brief",
      description: "Confirmed core workflows, tenancy rules, and user roles.",
    },
    {
      name: "Authentication, Core Workspace & Admin Controls",
      description: "Account onboarding, primary application views, and settings.",
    },
    {
      name: "QA Suite, Monitoring & Production Deployment",
      description: "End-to-end verification and production release handoff.",
    },
  ],
  "general-web": [
    {
      name: "Clarified Scope & Requirements Specification",
      description: "Signed-off feature inventory, target platform, and milestone plan.",
    },
    {
      name: "UI Wireframes & Design System Alignment",
      description: "Confirmed layout structure, typography, and responsive breakpoints.",
    },
    {
      name: "Core Application Build & Integration",
      description: "Implementation of confirmed functional requirements and data flows.",
    },
    {
      name: "QA Verification & Production Launch",
      description: "Cross-device testing, security review, and deployment handoff.",
    },
  ],
};

export function generateDeliverables(
  ctx: ExtractionContext,
  requirements: RequirementItem[]
): DeliverableItem[] {
  const base = DELIVERABLES_BY_TYPE[ctx.projectType] ?? DELIVERABLES_BY_TYPE["general-web"];
  const items: DeliverableItem[] = base.map((entry, idx) => ({
    id: `del-${idx + 1}`,
    name: entry.name,
    description: entry.description,
    completed: false,
  }));

  const explicitDeliverables = requirements.filter(
    (r) => r.category === "confirmed" && r.domain === "Deliverables"
  );
  explicitDeliverables.forEach((d, idx) => {
    items.push({
      id: `del-explicit-${idx + 1}`,
      name: "Client-Requested Handoff Artifact",
      description: `${d.description} (Source: "${d.evidence}")`,
      completed: false,
    });
  });

  return items;
}

export function generateFinalBrief(
  projectTitle: string,
  originalInput: string,
  ctx: ExtractionContext,
  requirements: RequirementItem[],
  healthScore: ProjectHealthScore,
  risks: RiskItem[],
  recommendations: RecommendationItem[],
  questions: ClientQuestion[],
  deliverables: DeliverableItem[],
  clientAnswers: ClientAnswerInput[]
): FinalBriefSections {
  const confirmed = requirements.filter((r) => r.category === "confirmed");
  const unclear = requirements.filter((r) => r.category === "unclear");
  const missing = requirements.filter((r) => r.category === "missing");

  const answeredCount = clientAnswers.filter((a) => (a.answer ?? "").trim().length > 0).length;

  const overview =
    `This project brief analyzes the client's request for ${projectTitle}. ` +
    `Initial client statement: "${originalInput.trim()}"` +
    (answeredCount > 0
      ? ` Follow-up clarification incorporates ${answeredCount} client answer(s), kept distinct from original statements.`
      : "");

  const executiveSummary =
    `BriefReady analyzed ${requirements.length} requirement items: ${confirmed.length} Confirmed, ` +
    `${unclear.length} Unclear/Conflicting, and ${missing.length} Missing. ` +
    `Indicative Rule-Based Health Score: ${healthScore.score}/100 (${healthScore.interpretation.split("—")[0].trim()}). ` +
    (questions.length > 0
      ? `Resolve the ${questions.filter((q) => q.priority === "high").length} high-priority clarification question(s) before finalizing budget and delivery dates.`
      : "Core requirements are ready for milestone sign-off.");

  const objective = `Deliver a well-scoped ${ctx.projectTypeLabel} aligned with verified client goals once open ambiguities and missing specifications are confirmed.`;

  const objectives = [
    objective,
    confirmed.length > 0
      ? `Preserve all ${confirmed.length} confirmed requirement(s) backed by verbatim evidence.`
      : "Establish baseline functional requirements with the client before design or build.",
    questions.length > 0
      ? `Close ${unclear.length} ambiguous and ${missing.length} missing requirement item(s) via structured client discovery.`
      : "Proceed to milestone planning and deliverables sign-off.",
  ];

  const functionalRequirements = [
    ...confirmed
      .filter(
        (r) =>
          r.domain === "Functional Features" ||
          r.domain === "Project Type" ||
          r.domain === "Integrations"
      )
      .map((r) => `[${r.source === "client-answer" ? "Client Answer" : "Confirmed"}] ${r.name}: ${r.description}`),
    ...unclear
      .filter((r) => r.domain === "Functional Features" || r.domain === "Technical Constraints")
      .map((r) => `[Needs Clarification] ${r.name}: ${r.reason}`),
  ];

  if (functionalRequirements.length === 0) {
    functionalRequirements.push(
      "[Needs Specification] Core user workflows and feature list must be confirmed with the client."
    );
  }

  const nonFunctionalReqs = [
    ...confirmed
      .filter(
        (r) =>
          r.domain === "Performance" ||
          r.domain === "Security & Auth" ||
          r.domain === "Design & UX"
      )
      .map((r) => `[Confirmed] ${r.name}: ${r.description}`),
    ...unclear
      .filter(
        (r) =>
          r.domain === "Performance" ||
          r.domain === "Security & Auth" ||
          r.domain === "Design & UX"
      )
      .map((r) => `[Unquantified Client Ask] ${r.name}: ${r.reason}`),
    "[System Suggestion] Target responsive breakpoints (mobile/tablet/desktop), HTTPS/TLS encryption, and <2.5s initial load pending client approval.",
  ];

  const technicalConsiderations = [
    ...confirmed
      .filter((r) => r.domain === "Technical Constraints" || r.domain === "Platform")
      .map((r) => `[Confirmed Fact] ${r.name}: ${r.description}`),
    "[System Suggestion] Finalize hosting, CMS/database selection, and third-party API credentials after catalog size, budget, and platform targets are confirmed.",
  ];

  return {
    projectTitle,
    executiveSummary,
    overview,
    objective,
    objectives,
    confirmedRequirements: confirmed.map(
      (r) =>
        `${r.name}: ${r.description} (${r.source === "client-answer" ? r.evidence : `Evidence: "${r.evidence}"`})`
    ),
    unclearRequirements: unclear.map((r) => `${r.name} — ${r.reason}`),
    missingRequirements: missing.map((r) => `${r.name} — ${r.reason}`),
    functionalRequirements,
    nonFunctionalRequirements: nonFunctionalReqs,
    expectedDeliverables: deliverables.map((d) => `${d.name}: ${d.description}`),
    technicalConsiderations,
    clientQuestions: questions.map((q) => {
      const ans = q.answer?.trim() ? ` — Client Answer: ${q.answer.trim()}` : "";
      return `[${q.priority.toUpperCase()}] ${q.question}${ans}`;
    }),
    riskAssessment: risks.map(
      (rk) => `[${rk.priority.toUpperCase()}] ${rk.title} — ${rk.suggestedResolution}`
    ),
    aiRecommendations: recommendations.map(
      (rc) => `[${rc.priority.toUpperCase()}] ${rc.title}: ${rc.action}`
    ),
    nextSteps: [
      questions.length > 0
        ? "Send the prioritized Client Clarification Questions to collect concrete answers on scope, budget, and timeline."
        : "Confirm milestone schedule with stakeholders.",
      "Record client answers in BriefReady and re-run analysis to update requirement status and health score.",
      "Export the finalized 17-section Executive PDF Report for formal Statement of Work sign-off.",
    ],
  };
}

export { buildProjectTitle };
