import type {
  AnalysisResult,
  ClientQuestion,
  ConfidenceLevel,
  DeliverableItem,
  FinalBriefSections,
  PriorityLevel,
  QuestionPriority,
  RequirementCategory,
  RequirementItem,
} from "../src/shared/types.ts";

const VALID_CATEGORIES = new Set<string>(["confirmed", "unclear", "missing"]);
const VALID_CONFIDENCE = new Set<string>(["high", "medium", "low"]);
const VALID_PRIORITY = new Set<string>(["high", "medium", "low", "none"]);
const VALID_Q_PRIORITY = new Set<string>(["high", "medium", "low"]);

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

export function isEvidenceInInput(evidence: string, originalInput: string): boolean {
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

  // Allow stripping outer quotation marks if the model wrapped a verbatim substring in quotes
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

export function validateAndVerifyAnalysis(
  raw: unknown,
  originalInput: string,
  mode: "live-ai" | "demo",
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
    const rawCat = asNonEmptyString(r.category).toLowerCase();
    const description = asNonEmptyString(r.description) || name;
    let evidence = asNonEmptyString(r.evidence);
    const rawConf = asNonEmptyString(r.confidence).toLowerCase();
    const rawPrio = asNonEmptyString(r.priority).toLowerCase();
    let reason = asNonEmptyString(r.reason);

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

    let evidenceVerified = false;
    let originalCategory: RequirementCategory | undefined;

    if (category === "confirmed") {
      if (isEvidenceInInput(evidence, originalInput)) {
        evidenceVerified = true;
        verifiedEvidenceCount += 1;
        if (!reason) reason = "Explicitly stated in the client request.";
      } else {
        downgradedCount += 1;
        originalCategory = "confirmed";
        category = "unclear";
        evidence = "";
        evidenceVerified = false;
        confidence = "low";
        if (priority === "none") priority = "medium";
        const downgradeNote =
          "Downgraded from Confirmed because the cited evidence was not found verbatim in the original client request.";
        reason = reason ? `${downgradeNote} Original note: ${reason}` : downgradeNote;
        warnings.push(
          `Requirement "${name}" was reclassified from Confirmed to Unclear (unverified evidence).`
        );
      }
    } else if (category === "unclear") {
      if (evidence.length > 0) {
        if (isEvidenceInInput(evidence, originalInput)) {
          evidenceVerified = true;
          verifiedEvidenceCount += 1;
        } else {
          warnings.push(
            `Removed unverified evidence quote from Unclear requirement "${name}".`
          );
          evidence = "";
          evidenceVerified = false;
        }
      }
      if (priority === "none") priority = "medium";
      if (!reason) reason = "Requires clarification from the client.";
    } else {
      // category === "missing"
      if (evidence.length > 0) {
        warnings.push(
          `Stripped evidence from Missing requirement "${name}" because missing items cannot cite source quotes.`
        );
        evidence = "";
      }
      evidenceVerified = false;
      if (priority === "none") priority = "medium";
      if (!reason) reason = "Necessary project specification not provided in the request.";
    }

    requirements.push({
      id: asNonEmptyString(r.id) || `req-${index + 1}`,
      name,
      category,
      description,
      evidence,
      confidence,
      priority,
      reason,
      evidenceVerified,
      ...(originalCategory ? { originalCategory } : {}),
    });
  });

  if (requirements.length === 0) {
    errors.push("At least one valid requirement is required.");
  }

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

    if (!question) return;

    const normalizedKey = normalizeTextForMatch(question);
    if (seenQuestions.has(normalizedKey)) return;
    seenQuestions.add(normalizedKey);

    const priority: QuestionPriority = VALID_Q_PRIORITY.has(rawPrio)
      ? (rawPrio as QuestionPriority)
      : "medium";

    clientQuestions.push({
      id: asNonEmptyString(q.id) || `q-${index + 1}`,
      question,
      relatedRequirement,
      reason,
      priority,
    });
  });

  clientQuestions.sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);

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

  const rawBrief = obj.finalBrief as Record<string, unknown>;
  const confirmedReqs = requirements.filter((r) => r.category === "confirmed");
  const unclearReqs = requirements.filter((r) => r.category === "unclear");
  const missingReqs = requirements.filter((r) => r.category === "missing");

  const finalBrief: FinalBriefSections = {
    overview: asNonEmptyString(rawBrief.overview) || summary,
    objective:
      asNonEmptyString(rawBrief.objective) ||
      `Clarify open specifications and deliver ${projectTitle} once key assumptions and constraints are confirmed.`,
    confirmedRequirements: confirmedReqs.map(
      (r) => `${r.name}: ${r.description} (Evidence: "${r.evidence}")`
    ),
    unclearRequirements: unclearReqs.map((r) => `${r.name} — ${r.reason}`),
    missingRequirements: missingReqs.map((r) => `${r.name} — ${r.reason}`),
    expectedDeliverables:
      deliverables.length > 0
        ? deliverables.map((d) => `${d.name}: ${d.description}`)
        : asStringArray(rawBrief.expectedDeliverables),
    clientQuestions: clientQuestions.map(
      (q) => `[${q.priority.toUpperCase()}] ${q.question}`
    ),
    risksAndPriorities: (() => {
      const provided = asStringArray(rawBrief.risksAndPriorities);
      if (provided.length > 0 && downgradedCount === 0) return provided;
      const derived = requirements
        .filter((r) => r.category !== "confirmed" && (r.priority === "high" || r.priority === "medium"))
        .map(
          (r) =>
            `${r.priority === "high" ? "High" : "Medium"} Priority (${r.category === "unclear" ? "Clarification needed" : "Missing spec"}): ${r.name} — ${r.reason}`
        );
      return derived.length > 0 ? derived : ["No high-priority scope risks identified."];
    })(),
  };

  const analysis: AnalysisResult = {
    projectTitle,
    summary,
    originalInput,
    mode,
    ...(notice ? { notice } : {}),
    analyzedAt: new Date().toISOString(),
    requirements,
    clientQuestions,
    deliverables,
    finalBrief,
    validationReport: {
      valid: errors.length === 0,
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
