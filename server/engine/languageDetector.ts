import type { LanguageAssessment } from "../../src/shared/types.ts";
import { normalizeForMatch, tokenize } from "./textProcessor.ts";

const ENGLISH_MARKER_WORDS = new Set<string>([
  "the",
  "a",
  "an",
  "and",
  "or",
  "but",
  "for",
  "with",
  "to",
  "of",
  "in",
  "on",
  "is",
  "are",
  "be",
  "should",
  "need",
  "want",
  "build",
  "create",
  "make",
  "website",
  "app",
  "application",
  "platform",
  "system",
  "project",
  "users",
  "user",
  "client",
  "business",
  "store",
  "shop",
  "page",
  "design",
  "budget",
  "deadline",
  "features",
  "feature",
  "mobile",
  "web",
  "data",
  "my",
  "our",
  "please",
]);

export function detectLanguageAndNoise(input: string): LanguageAssessment {
  const warnings: string[] = [];
  const trimmed = input.trim();

  if (!trimmed) {
    return {
      detectedLanguage: "Empty",
      confidence: 0,
      isMostlyEnglish: false,
      warnings: ["No text provided."],
    };
  }

  const nonAsciiLetters = (trimmed.match(/[^\x00-\x7F]/g) ?? []).filter((ch) =>
    /\p{L}/u.test(ch)
  ).length;
  const asciiLetters = (trimmed.match(/[A-Za-z]/g) ?? []).length;
  const totalLetters = Math.max(1, nonAsciiLetters + asciiLetters);
  const asciiRatio = asciiLetters / totalLetters;

  const tokens = tokenize(trimmed, false);
  const englishHits = tokens.filter((t) => ENGLISH_MARKER_WORDS.has(t)).length;
  const markerRatio = tokens.length > 0 ? englishHits / tokens.length : 0;

  if (asciiRatio < 0.45) {
    warnings.push(
      "Input appears predominantly non-English or uses non-Latin characters. BriefReady rules are calibrated for English project requests."
    );
    return {
      detectedLanguage: "Non-English / Mixed Script",
      confidence: Number((1 - asciiRatio).toFixed(2)),
      isMostlyEnglish: false,
      warnings,
    };
  }

  if (asciiRatio < 0.88) {
    warnings.push(
      "Mixed-language characters detected. Some non-English phrases may require manual review."
    );
    return {
      detectedLanguage: "Mixed (English + Other)",
      confidence: Number(asciiRatio.toFixed(2)),
      isMostlyEnglish: true,
      warnings,
    };
  }

  const normalized = normalizeForMatch(trimmed);
  if (tokens.length < 4 || (markerRatio === 0 && asciiLetters < 15)) {
    warnings.push(
      "Very brief or low-signal request detected. Provide fuller context or answer generated clarification questions."
    );
  }

  const confidence = Math.min(0.99, Math.max(0.55, 0.55 + markerRatio * 0.9));
  if (normalized.length > 0 && asciiRatio >= 0.88) {
    return {
      detectedLanguage: "English",
      confidence: Number(confidence.toFixed(2)),
      isMostlyEnglish: true,
      warnings,
    };
  }

  return {
    detectedLanguage: "English",
    confidence: 0.75,
    isMostlyEnglish: true,
    warnings,
  };
}
