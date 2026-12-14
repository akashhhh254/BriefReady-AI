import type { ClientAnswerInput, RequirementItem } from "../../src/shared/types.ts";
import { normalizeForMatch } from "./textProcessor.ts";

export interface EvidenceAuditSummary {
  requirements: RequirementItem[];
  verifiedEvidenceCount: number;
  downgradedCount: number;
  warnings: string[];
}

export function isQuoteVerbatimInText(
  evidence: string | null | undefined,
  sourceText: string
): boolean {
  if (typeof evidence !== "string" || typeof sourceText !== "string") {
    return false;
  }
  const trimmed = evidence.trim();
  if (trimmed.length < 2) return false;

  const normSource = normalizeForMatch(sourceText);
  const normEvidence = normalizeForMatch(trimmed);
  if (normEvidence.length >= 2 && normSource.includes(normEvidence)) {
    return true;
  }

  const unquoted = normEvidence.replace(/^["']+|["']+$/g, "").trim();
  return unquoted.length >= 2 && normSource.includes(unquoted);
}

export function auditRequirementsEvidence(
  rawRequirements: RequirementItem[],
  originalInput: string,
  clientAnswers: ClientAnswerInput[] = []
): EvidenceAuditSummary {
  const warnings: string[] = [];
  let verifiedEvidenceCount = 0;
  let downgradedCount = 0;

  const answerTexts = clientAnswers
    .map((a) => (a.answer ?? "").trim())
    .filter((a) => a.length > 0);

  const audited = rawRequirements.map((req) => {
    const item = { ...req };

    if (item.category === "missing") {
      if (item.evidence !== null) {
        warnings.push(
          `Stripped evidence from Missing requirement "${item.name}" because missing items cannot cite source quotes.`
        );
      }
      return {
        ...item,
        evidence: null,
        evidenceVerified: false,
      };
    }

    const isClientAnswerSource =
      item.source === "client-answer" &&
      typeof item.evidence === "string" &&
      item.evidence.startsWith("Client Answer (") &&
      (answerTexts.length === 0 ||
        answerTexts.some((ans) =>
          normalizeForMatch(item.evidence || "").includes(normalizeForMatch(ans))
        ));

    if (item.category === "confirmed") {
      if (isQuoteVerbatimInText(item.evidence, originalInput) || isClientAnswerSource) {
        verifiedEvidenceCount += 1;
        return {
          ...item,
          evidenceVerified: true,
        };
      }

      downgradedCount += 1;
      warnings.push(
        `Requirement "${item.name}" was reclassified from Confirmed to Unclear (cited evidence not found verbatim in original request).`
      );
      return {
        ...item,
        originalCategory: "confirmed" as const,
        category: "unclear" as const,
        evidence: null,
        evidenceVerified: false,
        confidence: "low" as const,
        priority: item.priority === "none" ? ("medium" as const) : item.priority,
        riskLevel: "medium" as const,
        reason: `Downgraded from Confirmed because the cited evidence was not found verbatim in the original client request. ${item.reason}`,
      };
    }

    // Category === "unclear"
    if (item.evidence) {
      if (isQuoteVerbatimInText(item.evidence, originalInput) || isClientAnswerSource) {
        verifiedEvidenceCount += 1;
        return {
          ...item,
          evidenceVerified: true,
        };
      }
      warnings.push(
        `Removed unverified evidence quote from Unclear requirement "${item.name}".`
      );
      return {
        ...item,
        evidence: null,
        evidenceVerified: false,
      };
    }

    return {
      ...item,
      evidence: null,
      evidenceVerified: false,
    };
  });

  return {
    requirements: audited,
    verifiedEvidenceCount,
    downgradedCount,
    warnings,
  };
}
