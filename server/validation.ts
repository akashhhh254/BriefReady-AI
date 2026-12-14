import type {
  AnalysisResult,
  ClientQuestion,
  ComplexityLevel,
  ConfidenceLevel,
  DeliverableItem,
  FinalBriefSections,
  HealthDimension,
  PriorityLevel,
  ProjectComplexity,
  ProjectHealthScore,
  QuestionPriority,
  RecommendationItem,
  RequirementCategory,
  RequirementItem,
  RequirementSource,
  RiskItem,
  RiskLevel,
  SuggestedAnswerType,
} from "../src/shared/types.ts";

const VALID_CATEGORIES = new Set<string>(["confirmed", "unclear", "missing"]);
const VALID_CONFIDENCE = new Set<string>(["high", "medium", "low"]);
const VALID_PRIORITY = new Set<string>(["high", "medium", "low", "none"]);
const VALID_RISK = new Set<string>(["high", "medium", "low"]);
const VALID_COMPLEXITY = new Set<string>(["Basic", "Intermediate", "Advanced"]);
const VALID_ANSWER_TYPES = new Set<string>(["text", "date", "number", "select"]);

const PRIORITY_RANK: Record<QuestionPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function normalizeTextForMatch(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function isEvidenceInInput(evidence: string | null | undefined, originalInput: string): boolean {
  if (typeof evidence !== "string" || typeof originalInput !== "string") {
    return false;
  }
  const trimmed = evidence.trim();
  if (trimmed.length < 2) {
    return false;
  }

  const normalizedInput = normalizeTextForMatch(originalInput);
  const normalizedEvidence = normalizeTextForMatch(trimmed);

  if (normalizedEvidence.length >= 2 && normalizedInput.includes(normalizedEvidence)) {
    return true;
  }

  const unquoted = normalizedEvidence.replace(/^["']+|["']+$/g, "").trim();
  if (unquoted.length >= 2 && normalizedInput.includes(unquoted)) {
    return true;
  }

  return false;
}

export interface ValidationOutcome {
  valid: boolean;
  schemaValid: boolean;
  errors: string[];
  warnings: string[];
  downgradedCount: number;
  verifiedEvidenceCount: number;
  analysis: AnalysisResult | null;
}

function asNonEmptyString(val: unknown): string {
  return typeof val === "string" ? val.trim() : "";
}

function asStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((item) => item.length > 0);
}

function clampScore(num: unknown, fallback = 50): number {
  const n = typeof num === "number" && Number.isFinite(num) ? num : fallback;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function deriveHealthScore(
  rawHealth: unknown,
  requirements: RequirementItem[]
): ProjectHealthScore {
  const confirmedCount = requirements.filter((r) => r.category === "confirmed").length;
  const totalCount = Math.max(1, requirements.length);
  const ratioScore = Math.round((confirmedCount / totalCount) * 100);

  const h =
    rawHealth && typeof rawHealth === "object" && !Array.isArray(rawHealth)
      ? (rawHealth as Record<string, unknown>)
      : {};

  const score = clampScore(h.score, Math.max(15, Math.min(85, ratioScore + 15)));
  const interpretation =
    asNonEmptyString(h.interpretation) ||
    asNonEmptyString(h.explanation) ||
    (score >= 75
      ? "Strong Clarity — Most core requirements are well-defined, with minor details to verify."
      : score >= 45
        ? "Moderate Clarity — Key objectives exist, but several ambiguities and missing specs need client input."
        : "Early Concept — High Ambiguity. Critical scope, timeline, or commercial parameters remain undefined.");

  const rawDims = Array.isArray(h.dimensions) ? h.dimensions : [];
  const dimensions: HealthDimension[] = rawDims
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const d = entry as Record<string, unknown>;
      const label = asNonEmptyString(d.label);
      if (!label) return null;
      const dimScore = clampScore(d.score, score);
      const rawStatus = asNonEmptyString(d.status).toLowerCase();
      const status: "strong" | "moderate" | "gap" =
        rawStatus === "strong" || rawStatus === "moderate" || rawStatus === "gap"
          ? rawStatus
          : dimScore >= 70
            ? "strong"
            : dimScore >= 40
              ? "moderate"
              : "gap";
      return {
        label,
        score: dimScore,
        status,
        note: asNonEmptyString(d.note) || "Evaluated from provided project details.",
      };
    })
    .filter((d): d is HealthDimension => d !== null);

  const fallbackDimensions: HealthDimension[] =
    dimensions.length >= 4
      ? dimensions
      : [
          {
            label: "Scope Clarity",
            score,
            status: score >= 70 ? "strong" : score >= 40 ? "moderate" : "gap",
            note: "Assessed from specificity of stated features and boundaries.",
          },
          {
            label: "Requirement Completeness",
            score: ratioScore,
            status: ratioScore >= 70 ? "strong" : ratioScore >= 40 ? "moderate" : "gap",
            note: `${confirmedCount} of ${totalCount} identified requirements are explicitly confirmed.`,
          },
          {
            label: "Budget Clarity",
            score: 0,
            status: "gap",
            note: "Requires commercial budget constraints.",
          },
          {
            label: "Deadline Clarity",
            score: 0,
            status: "gap",
            note: "Requires verified launch milestone or delivery window.",
          },
          {
            label: "Deliverable Clarity",
            score: 30,
            status: "gap",
            note: "Deliverables inferred from project context.",
          },
          {
            label: "Technical Specification Completeness",
            score: 25,
            status: "gap",
            note: "Technical constraints require confirmation.",
          },
        ];

  const areasForImprovement = asStringArray(h.areasForImprovement);
  if (areasForImprovement.length === 0) {
    requirements
      .filter((r) => r.category !== "confirmed")
      .slice(0, 4)
      .forEach((r) => areasForImprovement.push(`Clarify ${r.name}: ${r.reason}`));
  }

  return {
    score,
    interpretation,
    explanation: interpretation,
    dimensions: fallbackDimensions,
    areasForImprovement,
    disclaimer:
      "Indicative rule-based assessment calculated by the BriefReady Intelligence Engine from the clarity and completeness of the provided text—not a guaranteed prediction of project success.",
  };
}

export function validateAndVerifyAnalysis(
  raw: unknown,
  originalInput: string,
  notice?: string
): ValidationOutcome {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      valid: false,
      schemaValid: false,
      errors: ["Analysis payload must be a JSON object."],
      warnings: [],
      downgradedCount: 0,
      verifiedEvidenceCount: 0,
      analysis: null,
    };
  }

  const obj = raw as Record<string, unknown>;
  const projectTitle = asNonEmptyString(obj.projectTitle);
  const summary = asNonEmptyString(obj.summary);

  if (!projectTitle) errors.push("Missing or empty projectTitle.");
  if (!summary) errors.push("Missing or empty summary.");
  if (!Array.isArray(obj.requirements)) errors.push("requirements must be an array.");
  if (!Array.isArray(obj.clientQuestions)) errors.push("clientQuestions must be an array.");
  if (!Array.isArray(obj.deliverables)) errors.push("deliverables must be an array.");
  if (!obj.finalBrief || typeof obj.finalBrief !== "object" || Array.isArray(obj.finalBrief)) {
    errors.push("finalBrief must be an object.");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      schemaValid: false,
      errors,
      warnings,
      downgradedCount: 0,
      verifiedEvidenceCount: 0,
      analysis: null,
    };
  }

  // Collect recorded client question answers to validate client-answer-sourced claims
  const recordedAnswers = (obj.clientQuestions as unknown[])
    .map((q) =>
      q && typeof q === "object" && typeof (q as Record<string, unknown>).answer === "string"
        ? normalizeTextForMatch(String((q as Record<string, unknown>).answer))
        : ""
    )
    .filter((a) => a.length > 0);

  let downgradedCount = 0;
  let verifiedEvidenceCount = 0;

  const rawRequirements = obj.requirements as unknown[];
  const requirements: RequirementItem[] = [];

  rawRequirements.forEach((entry, index) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      errors.push(`requirements[${index}] must be an object.`);
      return;
    }
    const r = entry as Record<string, unknown>;
    const name = asNonEmptyString(r.name);
    const domain = asNonEmptyString(r.domain);
    const rawCat = asNonEmptyString(r.category).toLowerCase();
    const description = asNonEmptyString(r.description) || name;
    const rawEvidence = asNonEmptyString(r.evidence);
    const rawConf = asNonEmptyString(r.confidence).toLowerCase();
    const rawPrio = asNonEmptyString(r.priority).toLowerCase();
    const rawRisk = asNonEmptyString(r.riskLevel).toLowerCase();
    const rawSource = asNonEmptyString(r.source);
    let reason = asNonEmptyString(r.reason);
    let recommendedClarification = asNonEmptyString(r.recommendedClarification);

    if (!name) {
      errors.push(`requirements[${index}].name is required.`);
      return;
    }
    if (!VALID_CATEGORIES.has(rawCat)) {
      errors.push(`requirements[${index}].category "${rawCat}" is invalid.`);
      return;
    }

    let category = rawCat as RequirementCategory;
    let confidence: ConfidenceLevel = VALID_CONFIDENCE.has(rawConf)
      ? (rawConf as ConfidenceLevel)
      : "medium";
    let priority: PriorityLevel = VALID_PRIORITY.has(rawPrio)
      ? (rawPrio as PriorityLevel)
      : category === "confirmed"
        ? "none"
        : "medium";
    let riskLevel: RiskLevel = VALID_RISK.has(rawRisk)
      ? (rawRisk as RiskLevel)
      : priority === "high" || priority === "medium" || priority === "low"
        ? priority
        : category === "confirmed"
          ? "low"
          : "medium";

    const source: RequirementSource =
      rawSource === "client-answer" ? "client-answer" : "original-request";

    let evidence: string | null = rawEvidence || null;
    let evidenceVerified = false;
    let originalCategory: RequirementCategory | undefined;

    const isVerifiedClientAnswer =
      source === "client-answer" &&
      typeof evidence === "string" &&
      evidence.startsWith("Client Answer (") &&
      recordedAnswers.some((ans) => normalizeTextForMatch(evidence || "").includes(ans));

    if (category === "confirmed") {
      if (isEvidenceInInput(evidence, originalInput) || isVerifiedClientAnswer) {
        evidenceVerified = true;
        verifiedEvidenceCount += 1;
        if (!reason) reason = "Explicitly stated in the client request.";
        if (!recommendedClarification) {
          recommendedClarification = "No clarification required; verified verbatim in the client brief.";
        }
      } else {
        downgradedCount += 1;
        originalCategory = "confirmed";
        category = "unclear";
        evidence = null;
        evidenceVerified = false;
        confidence = "low";
        if (priority === "none") priority = "medium";
        riskLevel = "medium";
        const downgradeNote =
          "Downgraded from Confirmed because the cited evidence was not found verbatim in the original client request.";
        reason = reason ? `${downgradeNote} Original note: ${reason}` : downgradeNote;
        if (!recommendedClarification) {
          recommendedClarification = `Confirm with the client whether "${name}" is an explicit requirement and obtain concrete criteria.`;
        }
        warnings.push(
          `Requirement "${name}" was reclassified from Confirmed to Unclear (unverified evidence).`
        );
      }
    } else if (category === "unclear") {
      if (evidence) {
        if (isEvidenceInInput(evidence, originalInput) || isVerifiedClientAnswer) {
          evidenceVerified = true;
          verifiedEvidenceCount += 1;
        } else {
          warnings.push(
            `Removed unverified evidence quote from Unclear requirement "${name}".`
          );
          evidence = null;
          evidenceVerified = false;
        }
      }
      if (priority === "none") priority = "medium";
      if (!reason) reason = "Requires clarification from the client.";
      if (!recommendedClarification) {
        recommendedClarification = `Ask the client to provide specific, measurable details for ${name.toLowerCase()}.`;
      }
    } else {
      if (evidence) {
        warnings.push(
          `Stripped evidence from Missing requirement "${name}" because missing items cannot cite source quotes.`
        );
      }
      evidence = null;
      evidenceVerified = false;
      if (priority === "none") priority = "medium";
      if (!reason) reason = "Necessary project specification not provided in the request.";
      if (!recommendedClarification) {
        recommendedClarification = `Collect ${name.toLowerCase()} specifications from the client before estimation.`;
      }
    }

    requirements.push({
      id: asNonEmptyString(r.id) || `req-${index + 1}`,
      name,
      ...(domain ? { domain } : {}),
      category,
      description,
      evidence,
      confidence,
      priority,
      riskLevel,
      ...(typeof r.riskScore === "number" ? { riskScore: clampScore(r.riskScore) } : {}),
      ...(typeof r.impactScore === "number" ? { impactScore: clampScore(r.impactScore) } : {}),
      reason,
      recommendedClarification,
      evidenceVerified,
      source,
      ...(originalCategory ? { originalCategory } : {}),
    });
  });

  if (requirements.length === 0) {
    errors.push("At least one valid requirement is required.");
  }

  // Client Questions
  const rawQuestions = obj.clientQuestions as unknown[];
  const seenQuestions = new Set<string>();
  const clientQuestions: ClientQuestion[] = [];

  rawQuestions.forEach((entry, index) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      errors.push(`clientQuestions[${index}] must be an object.`);
      return;
    }
    const q = entry as Record<string, unknown>;
    const question = asNonEmptyString(q.question);
    const relatedRequirement = asNonEmptyString(q.relatedRequirement) || "General scope";
    const reason = asNonEmptyString(q.reason) || "Required to clarify project scope and estimation.";
    const rawPrio = asNonEmptyString(q.priority).toLowerCase();
    const rawType = asNonEmptyString(q.suggestedAnswerType).toLowerCase();

    if (!question) return;

    const normalizedKey = normalizeTextForMatch(question);
    if (seenQuestions.has(normalizedKey)) return;
    seenQuestions.add(normalizedKey);

    const priority: QuestionPriority = VALID_RISK.has(rawPrio)
      ? (rawPrio as QuestionPriority)
      : "medium";
    const suggestedAnswerType: SuggestedAnswerType = VALID_ANSWER_TYPES.has(rawType)
      ? (rawType as SuggestedAnswerType)
      : "text";
    const answerOptions = asStringArray(q.answerOptions);

    clientQuestions.push({
      id: asNonEmptyString(q.id) || `q-${index + 1}`,
      question,
      relatedRequirement,
      reason,
      priority,
      suggestedAnswerType,
      ...(answerOptions.length > 0 ? { answerOptions } : {}),
      answer: typeof q.answer === "string" ? q.answer : "",
      isCustom: Boolean(q.isCustom),
    });
  });

  clientQuestions.sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);

  // Deliverables
  const rawDeliverables = obj.deliverables as unknown[];
  const deliverables: DeliverableItem[] = [];
  rawDeliverables.forEach((entry, index) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      errors.push(`deliverables[${index}] must be an object.`);
      return;
    }
    const d = entry as Record<string, unknown>;
    const name = asNonEmptyString(d.name);
    if (!name) return;
    deliverables.push({
      id: asNonEmptyString(d.id) || `del-${index + 1}`,
      name,
      description: asNonEmptyString(d.description) || name,
      completed: Boolean(d.completed),
      isCustom: Boolean(d.isCustom),
    });
  });

  if (errors.length > 0) {
    return {
      valid: false,
      schemaValid: false,
      errors,
      warnings,
      downgradedCount,
      verifiedEvidenceCount,
      analysis: null,
    };
  }

  // Risks
  const rawRisks = Array.isArray(obj.risks) ? obj.risks : [];
  const risks: RiskItem[] = rawRisks
    .map((entry, idx): RiskItem | null => {
      if (!entry || typeof entry !== "object") return null;
      const rk = entry as Record<string, unknown>;
      const title = asNonEmptyString(rk.title);
      if (!title) return null;
      const rawPrio = asNonEmptyString(rk.priority).toLowerCase();
      return {
        id: asNonEmptyString(rk.id) || `risk-${idx + 1}`,
        title,
        explanation: asNonEmptyString(rk.explanation) || title,
        impact: asNonEmptyString(rk.impact) || "May delay estimation or implementation.",
        priority: VALID_RISK.has(rawPrio) ? (rawPrio as RiskLevel) : "medium",
        ...(typeof rk.riskScore === "number" ? { riskScore: clampScore(rk.riskScore) } : {}),
        ...(typeof rk.impactScore === "number" ? { impactScore: clampScore(rk.impactScore) } : {}),
        suggestedResolution:
          asNonEmptyString(rk.suggestedResolution) || "Clarify with client prior to build.",
      };
    })
    .filter((r): r is RiskItem => r !== null);

  if (risks.length === 0) {
    requirements
      .filter((r) => r.category !== "confirmed")
      .slice(0, 4)
      .forEach((r, idx) => {
        risks.push({
          id: `risk-derived-${idx + 1}`,
          title: `${r.category === "unclear" ? "Ambiguity" : "Missing Spec"}: ${r.name}`,
          explanation: r.reason,
          impact: "Can lead to inaccurate effort estimates or rework.",
          priority: r.riskLevel,
          suggestedResolution: `Confirm ${r.name.toLowerCase()} details with the client.`,
        });
      });
  }
  risks.sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);

  // Recommendations
  const rawRecs = Array.isArray(obj.recommendations) ? obj.recommendations : [];
  const recommendations: RecommendationItem[] = rawRecs
    .map((entry, idx): RecommendationItem | null => {
      if (!entry || typeof entry !== "object") return null;
      const rc = entry as Record<string, unknown>;
      const title = asNonEmptyString(rc.title);
      if (!title) return null;
      const rawPrio = asNonEmptyString(rc.priority).toLowerCase();
      return {
        id: asNonEmptyString(rc.id) || `rec-${idx + 1}`,
        title,
        action: asNonEmptyString(rc.action) || title,
        rationale: asNonEmptyString(rc.rationale) || "Reduces scope uncertainty.",
        priority: VALID_RISK.has(rawPrio) ? (rawPrio as RiskLevel) : "medium",
      };
    })
    .filter((r): r is RecommendationItem => r !== null);

  if (recommendations.length === 0) {
    clientQuestions.slice(0, 4).forEach((q, idx) => {
      recommendations.push({
        id: `rec-derived-${idx + 1}`,
        title: `Clarify ${q.relatedRequirement}`,
        action: q.question,
        rationale: q.reason,
        priority: q.priority,
      });
    });
  }

  // Complexity
  const rawComp =
    obj.complexity && typeof obj.complexity === "object" && !Array.isArray(obj.complexity)
      ? (obj.complexity as Record<string, unknown>)
      : {};
  const rawLevel = asNonEmptyString(rawComp.level);
  const complexity: ProjectComplexity = {
    level: VALID_COMPLEXITY.has(rawLevel) ? (rawLevel as ComplexityLevel) : "Intermediate",
    summary:
      asNonEmptyString(rawComp.summary) ||
      "Complexity estimated from requested capabilities and unresolved architectural dependencies.",
    factors:
      asStringArray(rawComp.factors).length > 0
        ? asStringArray(rawComp.factors)
        : ["Scope boundaries require confirmation before final technical sizing."],
  };

  // Health Score
  const healthScore = deriveHealthScore(obj.healthScore, requirements);

  // Final Brief
  const rawBrief = obj.finalBrief as Record<string, unknown>;
  const confirmedReqs = requirements.filter((r) => r.category === "confirmed");
  const unclearReqs = requirements.filter((r) => r.category === "unclear");
  const missingReqs = requirements.filter((r) => r.category === "missing");

  const parsedObjectives = asStringArray(rawBrief.objectives);
  const singleObjective = asNonEmptyString(rawBrief.objective);
  const objectives =
    parsedObjectives.length > 0
      ? parsedObjectives
      : [
          singleObjective ||
            `Clarify open specifications and deliver ${projectTitle} once key constraints are confirmed.`,
        ];

  const finalBrief: FinalBriefSections = {
    projectTitle: asNonEmptyString(rawBrief.projectTitle) || projectTitle,
    executiveSummary: asNonEmptyString(rawBrief.executiveSummary) || summary,
    overview: asNonEmptyString(rawBrief.overview) || summary,
    objective: singleObjective || objectives[0] || summary,
    objectives,
    confirmedRequirements: confirmedReqs.map(
      (r) =>
        `${r.name}: ${r.description} (${r.source === "client-answer" ? r.evidence : `Evidence: "${r.evidence}"`})`
    ),
    unclearRequirements: unclearReqs.map((r) => `${r.name} — ${r.reason}`),
    missingRequirements: missingReqs.map((r) => `${r.name} — ${r.reason}`),
    functionalRequirements:
      asStringArray(rawBrief.functionalRequirements).length > 0
        ? asStringArray(rawBrief.functionalRequirements)
        : [
            ...confirmedReqs.map((r) => `[Confirmed] ${r.name}: ${r.description}`),
            ...unclearReqs.map((r) => `[Clarify] ${r.name}: ${r.description}`),
          ],
    nonFunctionalRequirements:
      asStringArray(rawBrief.nonFunctionalRequirements).length > 0
        ? asStringArray(rawBrief.nonFunctionalRequirements)
        : [
            "[System Suggestion] Responsive design, fast page load benchmarks, and WCAG AA accessibility pending client confirmation.",
          ],
    expectedDeliverables:
      deliverables.length > 0
        ? deliverables.map((d) => `${d.name}: ${d.description}`)
        : asStringArray(rawBrief.expectedDeliverables),
    technicalConsiderations:
      asStringArray(rawBrief.technicalConsiderations).length > 0
        ? asStringArray(rawBrief.technicalConsiderations)
        : [
            "[System Suggestion] Finalize architecture, hosting, and integration stack once missing specs and budget are confirmed.",
          ],
    clientQuestions: clientQuestions.map(
      (q) => `[${q.priority.toUpperCase()}] ${q.question}`
    ),
    riskAssessment: risks.map(
      (rk) => `[${rk.priority.toUpperCase()}] ${rk.title} — ${rk.suggestedResolution}`
    ),
    aiRecommendations: recommendations.map(
      (rc) => `[${rc.priority.toUpperCase()}] ${rc.title}: ${rc.action}`
    ),
    nextSteps:
      asStringArray(rawBrief.nextSteps).length > 0
        ? asStringArray(rawBrief.nextSteps)
        : [
            "Share the prioritized clarification questions with the client.",
            "Confirm missing budget, timeline, and technical specifications.",
            "Sign off on the updated project brief and deliverable milestones.",
          ],
  };

  const analysis: AnalysisResult = {
    success: true,
    id: asNonEmptyString(obj.id) || `analysis-${Date.now()}`,
    projectTitle,
    ...(typeof obj.projectType === "string" ? { projectType: obj.projectType } : {}),
    summary,
    originalInput,
    mode: "briefready-engine",
    ...(notice ? { notice } : {}),
    analyzedAt: asNonEmptyString(obj.analyzedAt) || new Date().toISOString(),
    ...(typeof obj.appliedAnswersCount === "number"
      ? { appliedAnswersCount: obj.appliedAnswersCount }
      : {}),
    requirements,
    healthScore,
    risks,
    recommendations,
    complexity,
    clientQuestions,
    deliverables,
    finalBrief,
    validationReport: {
      valid: errors.length === 0 && downgradedCount === 0,
      verifiedEvidenceCount,
      downgradedCount,
      warnings,
      errors,
    },
  };

  return {
    valid: errors.length === 0,
    schemaValid: true,
    errors,
    warnings,
    downgradedCount,
    verifiedEvidenceCount,
    analysis,
  };
}
