import type { RequirementItem, RiskItem, RiskLevel } from "../../src/shared/types.ts";

const PRIORITY_RANK: Record<RiskLevel, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function scoreToRiskLevel(score: number): RiskLevel {
  if (score >= 75) return "high";
  if (score >= 45) return "medium";
  return "low";
}

export function buildPrioritizedRisks(
  requirements: RequirementItem[],
  conflictRisks: RiskItem[]
): RiskItem[] {
  const risks: RiskItem[] = [...conflictRisks];
  const seenTitles = new Set(risks.map((r) => r.title.toLowerCase()));

  let seq = 1;
  const gapItems = requirements
    .filter((r) => r.category !== "confirmed")
    .sort((a, b) => (b.riskScore ?? 50) - (a.riskScore ?? 50));

  for (const item of gapItems) {
    if (risks.length >= 9) break;
    const prefix = item.category === "unclear" ? "Ambiguity Risk" : "Missing Specification";
    const title = `${prefix}: ${item.name}`;
    if (seenTitles.has(title.toLowerCase())) continue;

    // Skip duplicating conflict items already emitted
    if (item.id.startsWith("req-conflict-")) continue;

    seenTitles.add(title.toLowerCase());
    const riskScore = item.riskScore ?? (item.riskLevel === "high" ? 82 : item.riskLevel === "medium" ? 58 : 34);
    const impactScore = item.impactScore ?? riskScore;
    const priority = scoreToRiskLevel(Math.round((riskScore + impactScore) / 2));

    const impactText =
      item.domain === "Budget"
        ? "Prevents accurate scoping, architecture selection, and commercial proposal sizing."
        : item.domain === "Timeline & Deadlines"
          ? "Creates schedule pressure and makes milestone commitments unreliable."
          : item.domain === "Integrations"
            ? "Blocks technical interface planning and third-party dependency estimation."
            : item.domain === "Security & Auth"
              ? "Introduces access-control gaps, compliance uncertainty, and rework risk."
              : "Increases likelihood of scope creep, assumption mismatches, and mid-project rework.";

    risks.push({
      id: `risk-eval-${seq++}`,
      title,
      explanation: item.reason,
      impact: impactText,
      priority,
      riskScore,
      impactScore,
      suggestedResolution: item.recommendedClarification,
    });
  }

  risks.sort((a, b) => {
    const rankDiff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    if (rankDiff !== 0) return rankDiff;
    return (b.riskScore ?? 50) - (a.riskScore ?? 50);
  });

  return risks;
}
