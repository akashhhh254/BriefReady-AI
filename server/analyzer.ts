import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import type { AnalysisResult } from "../src/shared/types.ts";
import { validateAndVerifyAnalysis } from "./validation.ts";

export const DEFAULT_AI_MODEL = "gemini-4-hydrogen";
export const FALLBACK_AI_MODEL = "gemini-3.5-flash-lite";

const DEPRECATED_MODELS = new Set<string>([
  "gemini-1.5-flash",
  "gemini-1.5-pro",
  "gemini-pro",
  "gemini-2.0-flash",
  "gemini-2.0-pro",
  "gemini-2.0-flash-thinking",
]);

export function getConfiguredModel(): string {
  const raw = process.env.GEMINI_MODEL?.trim() ?? "";
  if (!raw || raw === "MY_GEMINI_MODEL" || DEPRECATED_MODELS.has(raw.toLowerCase())) {
    return DEFAULT_AI_MODEL;
  }
  return raw;
}

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim() ?? "";
  return key.length > 0 && key !== "MY_GEMINI_API_KEY";
}

function getGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY?.trim(),
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

export class AnalyzerHttpError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "AnalyzerHttpError";
    this.status = status;
    this.code = code;
  }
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
          recommendedClarification: {
            type: Type.STRING,
            description:
              "Specific recommended clarification action or confirmation step for this requirement.",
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
          "recommendedClarification",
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
        functionalRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
        nonFunctionalRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
        technicalConsiderations: { type: Type.ARRAY, items: { type: Type.STRING } },
        nextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: [
        "projectTitle",
        "executiveSummary",
        "overview",
        "objectives",
        "functionalRequirements",
        "nonFunctionalRequirements",
        "technicalConsiderations",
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
Dissect the client's project request into validated, concise structured JSON without inventing facts, making silent assumptions, or fabricating evidence. Keep every description, reason, and array item crisp (1-2 short sentences max; target 6-9 total requirements, 3-4 risks, 3-4 recommendations, 4-5 client questions, 4-6 deliverables).

Strict Classification Rules:
1. "confirmed": ONLY facts explicitly and unambiguously stated in the client's text.
   - "evidence" MUST be an exact, character-for-character verbatim substring copied from the client's input text.
   - "priority" = "none", "riskLevel" = "low", "confidence" = "high".
2. "unclear": Mentioned requirements that are vague, subjective ("modern", "fast", "user-friendly", "good", "as soon as possible"), incomplete, or mutually conflicting.
   - "evidence" MUST be the exact verbatim substring from the client's text containing the vague or conflicting phrase.
   - "reason" MUST explain the ambiguity or contradiction.
   - "recommendedClarification" MUST state what specific decision or metric to request from the client.
3. "missing": Essential details NOT mentioned in the client's text (budget, deadline, payment methods, catalog size, user roles, platform, hosting, integrations, security/compliance).
   - "evidence" MUST be "". NEVER fabricate evidence for missing items.
   - "reason" MUST state that the information was not provided and why it matters.
   - "recommendedClarification" MUST state what specification to gather during discovery.

Do NOT assume budget, deadline, integrations, features, or technology stack unless explicitly stated. Detect contradictions between requirements and surface high-impact clarification questions.

Health Score:
- Score 0-100 across 6 dimensions: Requirement Completeness, Scope Clarity, Deadline Clarity, Budget Clarity, Deliverable Clarity, Technical Specification Completeness.

Risks & Recommendations:
- Ground risks and actionable discovery recommendations strictly in observed gaps.
- In finalBrief.nonFunctionalRequirements and finalBrief.technicalConsiderations, prefix AI suggestions with "[Proposed]" and verified facts with "[Confirmed]".

Complexity: "Basic", "Intermediate", or "Advanced" with 3 concise factors.
Client Questions: Focused, non-duplicate questions ranked "high", "medium", or "low" by project impact.
Deliverables: Concrete deliverables with "completed": false.`;

function supportsThinkingConfig(model: string): boolean {
  const m = model.toLowerCase();
  if (m.includes("lite")) return false;
  return m.startsWith("gemini-4-") || m.startsWith("gemini-3");
}

async function callGeminiStructured(
  model: string,
  prompt: string,
  timeoutMs: number
): Promise<unknown> {
  const ai = getGeminiClient();

  const generatePromise = ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: ANALYSIS_RESPONSE_SCHEMA,
      ...(supportsThinkingConfig(model)
        ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
        : {}),
    },
  });

  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error(`MODEL_TIMEOUT_${timeoutMs}ms`)), timeoutMs)
  );

  const response = await Promise.race([generatePromise, timeoutPromise]);
  const text = (response.text ?? "").trim();
  if (!text) {
    throw new AnalyzerHttpError(502, "EMPTY_AI_RESPONSE", "The AI model returned an empty response.");
  }

  const cleaned = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    throw new AnalyzerHttpError(
      422,
      "INVALID_AI_JSON",
      "The AI model returned malformed JSON output."
    );
  }
}

function classifyProviderError(err: unknown): AnalyzerHttpError {
  if (err instanceof AnalyzerHttpError) {
    return err;
  }
  const message =
    err instanceof Error ? err.message : "An unexpected error occurred during AI analysis.";

  if (
    message.includes("API_KEY_INVALID") ||
    message.includes("PERMISSION_DENIED") ||
    message.includes("401") ||
    message.includes("403")
  ) {
    return new AnalyzerHttpError(
      401,
      "AI_CREDENTIALS_INVALID",
      "The AI provider rejected the configured GEMINI_API_KEY. Verify your key in environment variables."
    );
  }

  if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
    return new AnalyzerHttpError(
      429,
      "AI_RATE_LIMITED",
      "AI provider rate limit or quota reached. Please wait a moment and retry."
    );
  }

  if (message.includes("MODEL_TIMEOUT")) {
    return new AnalyzerHttpError(
      504,
      "REQUEST_TIMEOUT",
      "The AI analysis request timed out while waiting for Gemini. Please retry."
    );
  }

  if (message.includes("UNAVAILABLE") || message.includes("503")) {
    return new AnalyzerHttpError(
      503,
      "AI_SERVICE_UNAVAILABLE",
      "The AI analysis service is temporarily unavailable. Please retry in a moment."
    );
  }

  if (message.includes("NOT_FOUND") || message.includes("404")) {
    return new AnalyzerHttpError(
      502,
      "AI_MODEL_NOT_FOUND",
      `Configured Gemini model "${getConfiguredModel()}" was not found or is unsupported.`
    );
  }

  return new AnalyzerHttpError(
    502,
    "AI_PROVIDER_FAILURE",
    `AI provider request failed: ${message}`
  );
}

export async function analyzeWithGemini(originalInput: string): Promise<AnalysisResult> {
  if (!isGeminiConfigured()) {
    throw new AnalyzerHttpError(
      401,
      "AI_CREDENTIALS_MISSING",
      "GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY to your deployment environment variables and redeploy."
    );
  }

  const primaryModel = getConfiguredModel();
  const basePrompt = `Analyze the following client project request and return concise structured JSON matching the schema.

Original Client Request:
"""
${originalInput}
"""

Rules:
- Every "confirmed" and "unclear" item's "evidence" MUST be an exact verbatim substring from Original Client Request above.
- Every "missing" item MUST have "evidence": "".
- Detect conflicting asks as "unclear" and ask a high-priority clarification question.`;

  // Attempt 1 uses configured primary model; Attempt 2 retries once with correction feedback or fallback model
  const attempts: Array<{ model: string; timeoutMs: number }> = [
    { model: primaryModel, timeoutMs: 22000 },
    {
      model: primaryModel === FALLBACK_AI_MODEL ? primaryModel : FALLBACK_AI_MODEL,
      timeoutMs: 22000,
    },
  ];

  let lastHttpError: AnalyzerHttpError | null = null;
  let retryFeedback = "";

  for (let i = 0; i < attempts.length; i++) {
    const { model, timeoutMs } = attempts[i];
    const prompt = retryFeedback
      ? `${basePrompt}\n\nCORRECTION REQUIRED:\n${retryFeedback}\nReturn strictly valid JSON matching all required fields.`
      : basePrompt;

    try {
      const parsed = await callGeminiStructured(model, prompt, timeoutMs);
      const outcome = validateAndVerifyAnalysis(parsed, originalInput);

      if (!outcome.schemaValid || !outcome.analysis) {
        const schemaMsg = `Invalid AI JSON structure: ${outcome.errors.join("; ")}`;
        retryFeedback = schemaMsg;
        lastHttpError = new AnalyzerHttpError(422, "INVALID_AI_OUTPUT", schemaMsg);
        continue;
      }

      return outcome.analysis;
    } catch (err) {
      const classified = classifyProviderError(err);
      lastHttpError = classified;

      // Never retry invalid credentials or quota exhaustion
      if (classified.status === 401 || classified.status === 429) {
        throw classified;
      }

      if (classified.status === 422) {
        retryFeedback = classified.message;
      }
    }
  }

  throw (
    lastHttpError ||
    new AnalyzerHttpError(
      502,
      "AI_PROVIDER_FAILURE",
      "Unable to produce a validated structured analysis from the AI provider."
    )
  );
}
