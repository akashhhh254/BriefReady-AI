import type {
  RecommendationItem,
  RequirementItem,
  RiskItem,
} from "../../src/shared/types.ts";
import type { ExtractionContext } from "./requirementExtractor.ts";

export function generateRecommendations(
  ctx: ExtractionContext,
  requirements: RequirementItem[],
  risks: RiskItem[]
): RecommendationItem[] {
  const recs: RecommendationItem[] = [];
  let seq = 1;

  if (risks.some((r) => r.id.startsWith("risk-conflict-"))) {
    const firstConflict = risks.find((r) => r.id.startsWith("risk-conflict-"))!;
    recs.push({
      id: `rec-${seq++}`,
      title: "Resolve Contradictory Scope Instructions First",
      action: firstConflict.suggestedResolution,
      rationale:
        "System Recommendation: Conflicting requirements block UI architecture, routing, and accurate estimation.",
      priority: "high",
    });
  }

  if (ctx.projectType === "ecommerce") {
    if (!ctx.coveredTopics.has("payment-integration")) {
      recs.push({
        id: `rec-${seq++}`,
        title: "Lock In Payment Gateway & Regional Checkout Rules",
        action:
          "System Suggestion: Confirm Stripe/PayPal/regional gateway support, currencies, and guest checkout policy before backend schema design.",
        rationale:
          "Checkout architecture and tax/shipping calculations depend directly on supported payment providers.",
        priority: "high",
      });
    }
    if (!ctx.coveredTopics.has("catalog-scale")) {
      recs.push({
        id: `rec-${seq++}`,
        title: "Quantify Product Catalog & SKU Variants",
        action:
          "System Suggestion: Document initial SKU count, product categories, and size/color attributes to choose between headless storefront vs. managed commerce.",
        rationale:
          "Catalog size determines search indexing, filter design, and inventory tooling.",
        priority: "medium",
      });
    }
  }

  if (!ctx.coveredTopics.has("budget") || !ctx.coveredTopics.has("timeline")) {
    recs.push({
      id: `rec-${seq++}`,
      title: "Establish Commercial Budget & Launch Milestones",
      action:
        "System Suggestion: Send the high-priority budget and target-date questions before issuing a fixed-price estimate.",
      rationale:
        "Undefined budgets and 'ASAP' timelines are the leading cause of scope and schedule friction.",
      priority: "high",
    });
  }

  const designUnclear = requirements.find(
    (r) => r.category === "unclear" && r.domain === "Design & UX"
  );
  if (designUnclear) {
    recs.push({
      id: `rec-${seq++}`,
      title: "Convert Subjective Design Terms Into Visual Benchmarks",
      action:
        "System Suggestion: Collect 2-3 reference URLs and brand assets so subjective words like 'modern' or 'easy to use' become testable UI criteria.",
      rationale:
        "Shared visual references eliminate subjective design revisions during build.",
      priority: "medium",
    });
  }

  if (!ctx.coveredTopics.has("authentication") && !ctx.coveredTopics.has("rbac-roles")) {
    recs.push({
      id: `rec-${seq++}`,
      title: "Confirm User Roles & Authentication Boundaries",
      action:
        "System Suggestion: Clarify whether the application requires user login, admin dashboards, or role-based permissions.",
      rationale:
        "Authentication and permissions affect database security rules and admin workflow scope.",
      priority: "medium",
    });
  }

  if (recs.length === 0) {
    recs.push({
      id: `rec-${seq++}`,
      title: "Confirm Acceptance Criteria & Kickoff Milestones",
      action:
        "System Suggestion: Review confirmed requirements with the client and convert deliverables into signed milestone checkpoints.",
      rationale:
        "Core parameters are well covered; formalizing acceptance tests ensures smooth delivery.",
      priority: "low",
    });
  }

  return recs.slice(0, 6);
}
