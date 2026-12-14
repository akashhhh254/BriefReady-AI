import type { AnalysisResult, ClientAnswerInput } from "../../src/shared/types.ts";
import { detectAmbiguities } from "./ambiguityDetector.ts";
import { detectConflicts } from "./conflictDetector.ts";
import { auditRequirementsEvidence } from "./evidenceValidator.ts";
import { calculateHealthScore } from "./healthScore.ts";
import { detectLanguageAndNoise } from "./languageDetector.ts";
import { detectMissingRequirements } from "./missingRequirementDetector.ts";
import { buildPrioritizedRisks } from "./priorityEngine.ts";
import { generateClientQuestions } from "./questionGenerator.ts";
import { generateRecommendations } from "./recommendationEngine.ts";
import {
  buildProjectTitle,
  estimateComplexity,
  generateDeliverables,
  generateFinalBrief,
} from "./reportGenerator.ts";
import { extractRequirements } from "./requirementExtractor.ts";
import { hasUsefulContent } from "./textProcessor.ts";

export class EngineHttpError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function analyzeProjectRequest(
  rawInput: string,
  clientAnswers: ClientAnswerInput[] = []
): AnalysisResult {
  const originalInput = rawInput.trim();
  if (!originalInput) {
    throw new EngineHttpError(
      400,
      "EMPTY_INPUT",
      "Please enter a client project request before running analysis."
    );
  }

  const languageInfo = detectLanguageAndNoise(originalInput);
  if (!hasUsefulContent(originalInput)) {
    throw new EngineHttpError(
      400,
      "INSUFFICIENT_PROJECT_DETAILS",
      "The input does not contain enough meaningful project information (e.g., only a greeting or random characters). Please describe what you want built."
    );
  }

  // 1. Extract confirmed requirements from original request & concrete client answers
  const ctx = extractRequirements(originalInput, clientAnswers);

  // 2. Detect vague/subjective/unmeasurable wording
  const ambiguityItems = detectAmbiguities(ctx);

  // 3. Detect explicit contradictions & conflicts
  const conflictOut = detectConflicts(originalInput, ctx);

  // 4. Detect missing project-type-specific & common specifications
  const allUnclear = [...conflictOut.unclearRequirements, ...ambiguityItems];
  const missingItems = detectMissingRequirements(ctx, allUnclear);

  // 5. Merge and strictly audit all evidence quotes
  const combinedRawReqs = [...ctx.confirmedItems, ...allUnclear, ...missingItems];
  const evidenceAudit = auditRequirementsEvidence(
    combinedRawReqs,
    originalInput,
    clientAnswers
  );

  // 6. Build deterministic risks & priority rankings
  const risks = buildPrioritizedRisks(evidenceAudit.requirements, conflictOut.risks);

  // 7. Compute 6-dimension Project Health Score (0-100)
  const healthScore = calculateHealthScore(
    ctx,
    evidenceAudit.requirements,
    conflictOut.risks.length
  );

  // 8. Generate clearly labeled system recommendations
  const recommendations = generateRecommendations(
    ctx,
    evidenceAudit.requirements,
    risks
  );

  // 9. Estimate complexity tier with caveats
  const complexity = estimateComplexity(
    ctx,
    evidenceAudit.requirements,
    conflictOut.risks.length
  );

  // 10. Generate deduplicated, impact-ranked clarification questions
  const clientQuestions = generateClientQuestions(
    evidenceAudit.requirements,
    conflictOut.questions,
    clientAnswers
  );

  // 11. Build deliverables checklist
  const deliverables = generateDeliverables(ctx, evidenceAudit.requirements);

  // 12. Assemble 14-section Final Brief
  const projectTitle = buildProjectTitle(ctx);
  const finalBrief = generateFinalBrief(
    projectTitle,
    originalInput,
    ctx,
    evidenceAudit.requirements,
    healthScore,
    risks,
    recommendations,
    clientQuestions,
    deliverables,
    clientAnswers
  );

  const confirmedCount = evidenceAudit.requirements.filter(
    (r) => r.category === "confirmed"
  ).length;
  const unclearCount = evidenceAudit.requirements.filter(
    (r) => r.category === "unclear"
  ).length;
  const missingCount = evidenceAudit.requirements.filter(
    (r) => r.category === "missing"
  ).length;
  const appliedAnswersCount = clientAnswers.filter(
    (a) => (a.answer ?? "").trim().length > 0
  ).length;

  const summary =
    `${projectTitle} analysis identified ${evidenceAudit.requirements.length} requirement items: ` +
    `${confirmedCount} Confirmed, ${unclearCount} Unclear/Conflicting, and ${missingCount} Missing. ` +
    `Indicative Health Score: ${healthScore.score}/100.` +
    (appliedAnswersCount > 0
      ? ` Includes ${appliedAnswersCount} applied client clarification answer(s).`
      : "");

  const warnings = [...languageInfo.warnings, ...evidenceAudit.warnings];
  const notice =
    warnings.length > 0
      ? warnings.join(" ")
      : undefined;

  return {
    success: true,
    id: `brief-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    projectTitle,
    projectType: ctx.projectTypeLabel,
    summary,
    originalInput,
    mode: "briefready-engine",
    ...(notice ? { notice } : {}),
    analyzedAt: new Date().toISOString(),
    appliedAnswersCount,
    languageInfo,
    requirements: evidenceAudit.requirements,
    healthScore,
    risks,
    recommendations,
    complexity,
    clientQuestions,
    deliverables,
    finalBrief,
    validationReport: {
      valid: true,
      verifiedEvidenceCount: evidenceAudit.verifiedEvidenceCount,
      downgradedCount: evidenceAudit.downgradedCount,
      warnings,
      errors: [],
    },
  };
}
