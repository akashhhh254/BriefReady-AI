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
          reason: {
            type: Type.STRING,
            description:
              "Why this is confirmed, why it is unclear/conflicting, or why this missing detail is needed.",
          },
        },
        required: ["name", "category", "description", "evidence", "confidence", "priority", "reason"],
      },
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
        overview: { type: Type.STRING },
        objective: { type: Type.STRING },
        confirmedRequirements: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        unclearRequirements: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        missingRequirements: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        expectedDeliverables: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        risksAndPriorities: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: [
        "overview",
        "objective",
        "confirmedRequirements",
        "unclearRequirements",
        "missingRequirements",
        "expectedDeliverables",
        "risksAndPriorities",
      ],
    },
  },
  required: [
    "projectTitle",
    "summary",
    "requirements",
    "clientQuestions",
    "deliverables",
    "finalBrief",
  ],
};

const SYSTEM_INSTRUCTION = `You are BriefReady, a senior software architect and technical business analyst.
Your job is to dissect raw client project requests into a validated, structured requirement analysis without EVER inventing facts, silently assuming details, or fabricating evidence.

Strict Classification Rules:
1. "confirmed": ONLY facts explicitly and unambiguously stated in the client's text.
   - "evidence" MUST be an exact, character-for-character verbatim substring or sentence copied from the client's input text. Do not paraphrase or alter punctuation inside "evidence".
   - "priority" should be "none". "confidence" is typically "high".
2. "unclear": Requirements mentioned in the text that are vague, subjective (e.g. "modern", "fast", "user-friendly", "good app", "as soon as possible"), underspecified, or mutually conflicting/contradictory (e.g. "only one page and a separate page for every product").
   - "evidence" MUST be the exact verbatim substring from the client's text that contains the vague or conflicting phrase.
   - "reason" MUST explain the exact ambiguity, subjectivity, or contradiction.
3. "missing": Essential project details NOT mentioned in the client's text that are required for architecture, estimation, or delivery (such as budget, deadline, payment methods, product count/categories, target users, core features, authentication/roles, platform, hosting, or integrations).
   - "evidence" MUST be an empty string "". NEVER fabricate evidence for missing items.
   - "reason" MUST explain why this missing detail matters for project scope and estimation.
   - "priority" MUST be "high", "medium", or "low".

Client Questions Rules:
- Generate focused, non-duplicate clarification questions covering all unclear, conflicting, and missing items.
- Rank priority ("high", "medium", "low") by impact on architecture, estimation, and feasibility.
- Avoid generic filler questions; tailor questions to the domain and specific gaps in the request.

Deliverables Rules:
- List concrete expected project deliverables (plus a discovery/sign-off deliverable if major gaps exist). Set "completed" to false.

Final Brief Rules:
- Do not state unconfirmed assumptions as confirmed facts. Keep overview and objective honest about open gaps.`;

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

  // Strip optional markdown code fences if ever present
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
- Detect any conflicting statements as "unclear" and generate a high-priority clarification question asking the client to resolve the contradiction.`;

  let lastError: string | null = null;
  let retryFeedback = "";

  // Initial attempt + 1 automatic retry if JSON is invalid or confirmed evidence fails verification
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

      // If any confirmed requirement had unsupported evidence on attempt 0, retry once
      if (attempt === 0 && outcome.downgradedCount > 0) {
        retryFeedback = `One or more "confirmed" items cited evidence not found verbatim in the client request (${outcome.warnings.join(" ")}). Either provide an exact verbatim quote from the input or classify the item as "unclear" or "missing".`;
        continue;
      }

      return outcome.analysis;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to parse AI output.";
      lastError = msg;
      retryFeedback = `Previous output failed with error: ${msg}. Return strictly valid JSON.`;
      // If it's an API auth/quota error (not JSON parse/validation), don't waste a retry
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
