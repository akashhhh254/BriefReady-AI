import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import type { AnalysisResult } from "../src/shared/types.ts";
import { validateAndVerifyAnalysis } from "./validation.ts";

export const AI_MODEL_NAME = "gemini-4-hydrogen";

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim() ?? "";
  return key.length > 0 && key !== "MY_GEMINI_API_KEY";
}

function getGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const ANALYSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    projectTitle: {
      type: Type.STRING,
      description: "Concise, descriptive title of the project inferred strictly from the input.",
    },
    summary: {
      type: Type.STRING,
      description: "2-3 sentence factual summary of what was requested and what remains undefined.",
    },
    requirements: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          category: {
            type: Type.STRING,
            description: "Must be exactly one of: confirmed, unclear, missing",
          },
          description: { type: Type.STRING },
          evidence: {
            type: Type.STRING,
            description:
              "For confirmed and unclear items, copy an exact verbatim substring/sentence from the original client input. For missing items, return an empty string.",
          },
          confidence: {
            type: Type.STRING,
            description: "Must be exactly one of: high, medium, low",
          },
          priority: {
            type: Type.STRING,
            description: "Must be one of: high, medium, low, none (use none for confirmed items)",
          },
          riskLevel: {
            type: Type.STRING,
            description: "Must be exactly one of: high, medium, low",
          },
          reason: {
            type: Type.STRING,
            description:
              "Why this is confirmed, why it is unclear/conflicting, or why this missing detail is needed.",
          },
        },
        required: [
          "name",
          "category",
          "description",
          "evidence",
          "confidence",
          "priority",
          "riskLevel",
          "reason",
        ],
      },
    },
    healthScore: {
      type: Type.OBJECT,
      properties: {
        score: {
          type: Type.INTEGER,
          description: "0 to 100 clarity and completeness score based on the client request.",
        },
        interpretation: {
          type: Type.STRING,
          description: "Short headline and explanation of the score.",
        },
        dimensions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              score: { type: Type.INTEGER },
              status: { type: Type.STRING, description: "strong, moderate, or gap" },
              note: { type: Type.STRING },
            },
            required: ["label", "score", "status", "note"],
          },
        },
        areasForImprovement: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ["score", "interpretation", "dimensions", "areasForImprovement"],
    },
    risks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          explanation: { type: Type.STRING },
          impact: { type: Type.STRING },
          priority: { type: Type.STRING, description: "high, medium, or low" },
          suggestedResolution: { type: Type.STRING },
        },
        required: ["title", "explanation", "impact", "priority", "suggestedResolution"],
      },
    },
    recommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          action: { type: Type.STRING },
          rationale: { type: Type.STRING },
          priority: { type: Type.STRING, description: "high, medium, or low" },
        },
        required: ["title", "action", "rationale", "priority"],
      },
    },
    complexity: {
      type: Type.OBJECT,
      properties: {
        level: { type: Type.STRING, description: "Basic, Intermediate, or Advanced" },
        summary: { type: Type.STRING },
        factors: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["level", "summary", "factors"],
    },
    clientQuestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          relatedRequirement: { type: Type.STRING },
          reason: { type: Type.STRING },
          priority: {
            type: Type.STRING,
            description: "Must be exactly one of: high, medium, low",
          },
        },
        required: ["question", "relatedRequirement", "reason", "priority"],
      },
    },
    deliverables: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          completed: { type: Type.BOOLEAN },
        },
        required: ["name", "description", "completed"],
      },
    },
    finalBrief: {
      type: Type.OBJECT,
      properties: {
        projectTitle: { type: Type.STRING },
        executiveSummary: { type: Type.STRING },
        overview: { type: Type.STRING },
        objectives: { type: Type.ARRAY, items: { type: Type.STRING } },
        confirmedRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
        unclearRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
        missingRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
        functionalRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
        nonFunctionalRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
        expectedDeliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
        technicalConsiderations: { type: Type.ARRAY, items: { type: Type.STRING } },
        riskAssessment: { type: Type.ARRAY, items: { type: Type.STRING } },
        aiRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
        nextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: [
        "projectTitle",
        "executiveSummary",
        "overview",
        "objectives",
        "confirmedRequirements",
        "unclearRequirements",
        "missingRequirements",
        "functionalRequirements",
        "nonFunctionalRequirements",
        "expectedDeliverables",
        "technicalConsiderations",
        "riskAssessment",
        "aiRecommendations",
        "nextSteps",
      ],
    },
  },
  required: [
    "projectTitle",
    "summary",
    "requirements",
    "healthScore",
    "risks",
    "recommendations",
    "complexity",
    "clientQuestions",
    "deliverables",
    "finalBrief",
  ],
};

const SYSTEM_INSTRUCTION = `You are BriefReady, a senior software architect and technical business analyst.
Your job is to dissect raw client project requests into a validated, structured requirement analysis without EVER inventing facts, silently assuming details, or fabricating evidence.

Strict Classification Rules:
1. "confirmed": ONLY facts explicitly and unambiguously stated in the client's text.
   - "evidence" MUST be an exact, character-for-character verbatim substring or sentence copied from the client's input text.
   - "priority" should be "none". "riskLevel" is typically "low". "confidence" is "high".
2. "unclear": Requirements mentioned in the text that are vague, subjective (e.g. "modern", "fast", "user-friendly", "good app", "as soon as possible"), underspecified, or mutually conflicting/contradictory.
   - "evidence" MUST be the exact verbatim substring from the client's text containing the vague or conflicting phrase.
   - "reason" MUST explain the exact ambiguity, subjectivity, or contradiction.
3. "missing": Essential project details NOT mentioned in the client's text that are required for architecture, estimation, or delivery (budget, deadline, payment methods, scale, user roles, platform, hosting, integrations).
   - "evidence" MUST be an empty string "". NEVER fabricate evidence for missing items.

Health Score Rules:
- Evaluate 0-100 across 6 dimensions: Requirement Completeness, Scope Clarity, Deadline Clarity, Budget Clarity, Deliverable Clarity, Technical Specification Completeness.
- Be honest and conservative when requests are vague or omit budget/deadlines.

Risk Analysis & AI Recommendations Rules:
- Identify real risks grounded in missing/unclear items (never generic filler).
- Recommendations must be actionable next steps for discovery—never disguise AI suggestions as confirmed client requirements.
- In finalBrief.nonFunctionalRequirements and finalBrief.technicalConsiderations, prefix AI suggestions with "[Proposed]" or "[Suggestion]" and verified client facts with "[Fact]" or "[Confirmed]".

Complexity Rules:
- Classify strictly as "Basic", "Intermediate", or "Advanced" and list concrete technical/scope factors.

Client Questions & Deliverables Rules:
- Generate focused, non-duplicate clarification questions ranked by impact ("high", "medium", "low").
- List concrete expected deliverables with "completed": false.`;

async function callGeminiStructured(prompt: string): Promise<unknown> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: AI_MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: ANALYSIS_RESPONSE_SCHEMA,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  const text = (response.text ?? "").trim();
  if (!text) {
    throw new Error("The AI model returned an empty response.");
  }

  const cleaned = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  return JSON.parse(cleaned);
}

export async function analyzeWithGemini(originalInput: string): Promise<AnalysisResult> {
  const basePrompt = `Analyze the following client project request and return structured JSON matching the schema.

Original Client Request:
"""
${originalInput}
"""

Remember:
- Every "confirmed" and "unclear" requirement's "evidence" field MUST be an exact verbatim substring from the Original Client Request above.
- Every "missing" requirement MUST have "evidence": "".
- Detect any conflicting statements as "unclear" and generate a high-priority clarification question asking the client to resolve the contradiction.
- Never present AI suggestions or proposed non-functional specs as confirmed client requirements.`;

  let lastError: string | null = null;
  let retryFeedback = "";

  for (let attempt = 0; attempt < 2; attempt++) {
    const prompt =
      attempt === 0
        ? basePrompt
        : `${basePrompt}\n\nCORRECTION REQUIRED FROM PREVIOUS ATTEMPT:\n${retryFeedback}\nEnsure valid JSON and copy "evidence" strings character-for-character from the Original Client Request.`;

    try {
      const parsed = await callGeminiStructured(prompt);
      const outcome = validateAndVerifyAnalysis(parsed, originalInput, "live-ai");

      if (!outcome.schemaValid || !outcome.analysis) {
        lastError = `Invalid AI JSON structure: ${outcome.errors.join("; ")}`;
        retryFeedback = lastError;
        continue;
      }

      if (attempt === 0 && outcome.downgradedCount > 0) {
        retryFeedback = `One or more "confirmed" items cited evidence not found verbatim in the client request (${outcome.warnings.join(" ")}). Either provide an exact verbatim quote from the input or classify the item as "unclear" or "missing".`;
        continue;
      }

      return outcome.analysis;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to parse AI output.";
      lastError = msg;
      retryFeedback = `Previous output failed with error: ${msg}. Return strictly valid JSON.`;
      if (
        msg.includes("API_KEY_INVALID") ||
        msg.includes("PERMISSION_DENIED") ||
        msg.includes("403") ||
        msg.includes("401")
      ) {
        throw err;
      }
    }
  }

  throw new Error(
    lastError || "Unable to produce a validated structured analysis from the AI provider."
  );
}
