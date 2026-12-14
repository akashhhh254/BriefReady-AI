import type {
  HealthDimension,
  ProjectHealthScore,
  RequirementItem,
} from "../../src/shared/types.ts";
import type { ExtractionContext } from "./requirementExtractor.ts";

function toStatus(score: number): "strong" | "moderate" | "gap" {
  if (score >= 70) return "strong";
  if (score >= 42) return "moderate";
  return "gap";
}

function clamp(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function calculateHealthScore(
  ctx: ExtractionContext,
  requirements: RequirementItem[],
  conflictCount: number
): ProjectHealthScore {
  const confirmed = requirements.filter((r) => r.category === "confirmed");
  const unclear = requirements.filter((r) => r.category === "unclear");
  const missing = requirements.filter((r) => r.category === "missing");
  const total = Math.max(1, requirements.length);

  // 1. Scope Clarity
  const functionalConfirmed = confirmed.filter(
    (r) =>
      r.domain === "Functional Features" ||
      r.domain === "Project Type" ||
      r.domain === "Business Domain"
  ).length;
  const scopeBase = 20 + functionalConfirmed * 16 - conflictCount * 18 - unclear.length * 6;
  const scopeClarity = clamp(scopeBase);

  // 2. Requirement Completeness
  const completeness = clamp((confirmed.length / total) * 100);

  // 3. Budget Clarity
  const hasConfirmedBudget = ctx.coveredTopics.has("budget");
  const hasVagueBudget = unclear.some((r) => r.domain === "Budget");
  const budgetClarity = hasConfirmedBudget ? 92 : hasVagueBudget ? 25 : 0;

  // 4. Deadline Clarity
  const hasConfirmedDeadline = ctx.coveredTopics.has("timeline");
  const hasVagueDeadline = unclear.some((r) => r.domain === "Timeline & Deadlines");
  const deadlineClarity = hasConfirmedDeadline ? 90 : hasVagueDeadline ? 22 : 0;

  // 5. Deliverable Clarity
  const hasExplicitDeliverables = ctx.coveredTopics.has("deliverables-explicit");
  const deliverableClarity = clamp(
    (hasExplicitDeliverables ? 65 : 25) +
      (ctx.coveredTopics.has("project-type") ? 20 : 0) +
      Math.min(15, functionalConfirmed * 5) -
      conflictCount * 10
  );

  // 6. Technical Specification Completeness
  const techSignals = [
    "platform-web",
    "platform-ios-android",
    "platform-clarified",
    "tech-stack",
    "authentication",
    "rbac-roles",
    "payment-integration",
    "integrations-third-party",
    "security-compliance",
    "catalog-scale",
  ].filter((k) => ctx.coveredTopics.has(k)).length;
  const techSpecCompleteness = clamp(15 + techSignals * 15 - conflictCount * 12);

  const dimensions: HealthDimension[] = [
    {
      label: "Scope Clarity",
      score: scopeClarity,
      status: toStatus(scopeClarity),
      note:
        conflictCount > 0
          ? `${conflictCount} conflicting requirement(s) reduce scope clarity until resolved.`
          : functionalConfirmed >= 2
            ? "Core project direction and functional boundaries are outlined."
            : "Core workflows need concrete functional specification.",
    },
    {
      label: "Requirement Completeness",
      score: completeness,
      status: toStatus(completeness),
      note: `${confirmed.length} of ${total} analyzed requirements are confirmed (${missing.length} missing, ${unclear.length} unclear).`,
    },
    {
      label: "Budget Clarity",
      score: budgetClarity,
      status: toStatus(budgetClarity),
      note: hasConfirmedBudget
        ? "Numeric budget expectation or band is confirmed."
        : hasVagueBudget
          ? "Subjective budget wording requires a concrete numeric range."
          : "No budget figures provided in client request.",
    },
    {
      label: "Deadline Clarity",
      score: deadlineClarity,
      status: toStatus(deadlineClarity),
      note: hasConfirmedDeadline
        ? "Concrete timeframe or target launch date provided."
        : hasVagueDeadline
          ? "Urgency phrasing (e.g., ASAP) lacks a measurable launch date."
          : "No target deadline or schedule window provided.",
    },
    {
      label: "Deliverable Clarity",
      score: deliverableClarity,
      status: toStatus(deliverableClarity),
      note: hasExplicitDeliverables
        ? "Explicit handoff deliverables are noted in the brief."
        : "Expected deliverables are inferred from project type and need sign-off.",
    },
    {
      label: "Technical Specification Completeness",
      score: techSpecCompleteness,
      status: toStatus(techSpecCompleteness),
      note:
        techSignals >= 3
          ? `${techSignals} technical/platform/security specifications identified.`
          : "Platform, auth, integrations, and technical stack remain largely unspecified.",
    },
  ];

  // Weighted aggregate across the 6 dimensions
  const overallScore = clamp(
    scopeClarity * 0.24 +
      completeness * 0.22 +
      budgetClarity * 0.14 +
      deadlineClarity * 0.14 +
      deliverableClarity * 0.12 +
      techSpecCompleteness * 0.14
  );

  const interpretation =
    overallScore >= 75
      ? "Strong Clarity — Most core requirements, constraints, and technical parameters are well-defined."
      : overallScore >= 45
        ? "Moderate Clarity — Project intent is clear, but key details (budget, deadline, or technical specs) require alignment."
        : "Early Concept — High Ambiguity. Critical scope, timeline, and commercial details must be clarified before quoting or build.";

  const areasForImprovement = requirements
    .filter((r) => r.category !== "confirmed")
    .sort((a, b) => (b.impactScore ?? 50) - (a.impactScore ?? 50))
    .slice(0, 5)
    .map((r) => `${r.name}: ${r.recommendedClarification}`);

  return {
    score: overallScore,
    interpretation,
    explanation: interpretation,
    dimensions,
    areasForImprovement,
    disclaimer:
      "Indicative rule-based assessment calculated by the BriefReady Intelligence Engine from the clarity and completeness of the provided text—not a guaranteed prediction of project success.",
  };
}
