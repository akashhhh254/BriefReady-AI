/**
 * BriefReady Intelligence Engine — Text Processing Module
 * Pure local normalization, verbatim sentence segmentation, tokenization, and similarity utilities.
 */

export function normalizeTypography(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u00A0/g, " ");
}

export function normalizeWhitespace(text: string): string {
  return normalizeTypography(text).replace(/\s+/g, " ").trim();
}

export function normalizeForMatch(text: string): string {
  return normalizeWhitespace(text).toLowerCase();
}

/**
 * Segments input into verbatim substrings preserved exactly as they appear in `originalInput`
 * so every cited evidence sentence passes strict verbatim substring verification.
 */
export function segmentSentences(originalInput: string): string[] {
  if (!originalInput || !originalInput.trim()) return [];

  const results: string[] = [];
  let start = 0;
  const len = originalInput.length;

  const pushSlice = (rawStart: number, rawEnd: number) => {
    const raw = originalInput.slice(rawStart, rawEnd);
    const trimmed = raw.trim();
    if (trimmed.length >= 2) {
      results.push(trimmed);
    }
  };

  for (let i = 0; i < len; i++) {
    const ch = originalInput[i];
    const next = i + 1 < len ? originalInput[i + 1] : "";

    // Split on newlines
    if (ch === "\n" || ch === "\r") {
      pushSlice(start, i);
      start = i + 1;
      continue;
    }

    // Split on semicolon
    if (ch === ";") {
      pushSlice(start, i + 1);
      start = i + 1;
      continue;
    }

    // Split on sentence-ending punctuation followed by whitespace or end
    if (ch === "." || ch === "!" || ch === "?") {
      const prev = i > 0 ? originalInput[i - 1] : "";
      const isDecimal = ch === "." && /\d/.test(prev) && /\d/.test(next);
      const isAbbrev =
        ch === "." &&
        /(?:e\.g|i\.e|etc|vs|mr|ms|dr|inc|ltd)$/i.test(
          originalInput.slice(Math.max(0, i - 4), i + 1)
        );
      if (!isDecimal && !isAbbrev && (next === "" || /\s/.test(next))) {
        pushSlice(start, i + 1);
        start = i + 1;
      }
    }
  }

  if (start < len) {
    pushSlice(start, len);
  }

  return results;
}

export function splitClauses(sentence: string): string[] {
  return sentence
    .split(/(?:,\s*(?:and|but|or|while|however)\s+|\s+(?:and|but|however|while)\s+|,\s+)/i)
    .map((c) => c.trim())
    .filter((c) => c.length >= 2);
}

const STOP_WORDS = new Set<string>([
  "a",
  "an",
  "the",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "to",
  "of",
  "in",
  "on",
  "at",
  "for",
  "with",
  "by",
  "from",
  "as",
  "and",
  "or",
  "but",
  "it",
  "its",
  "this",
  "that",
  "these",
  "those",
  "my",
  "our",
  "your",
  "we",
  "i",
  "me",
  "you",
  "they",
  "should",
  "would",
  "could",
  "will",
  "can",
  "must",
  "need",
  "want",
  "like",
  "please",
]);

export function stemSimple(word: string): string {
  const w = word.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (w.length <= 3) return w;
  if (w.endsWith("ies") && w.length > 4) return `${w.slice(0, -3)}y`;
  if (w.endsWith("ing") && w.length > 5) return w.slice(0, -3);
  if (w.endsWith("ed") && w.length > 4) return w.slice(0, -2);
  if (w.endsWith("es") && w.length > 4) return w.slice(0, -2);
  if (w.endsWith("s") && !w.endsWith("ss") && w.length > 3) return w.slice(0, -1);
  return w;
}

export function tokenize(text: string, removeStopWords = false): string[] {
  const raw = normalizeForMatch(text)
    .replace(/[^a-z0-9\s/-]/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (!removeStopWords) return raw;
  return raw.filter((t) => !STOP_WORDS.has(t));
}

export function generateNgrams(tokens: string[], n = 2): string[] {
  if (tokens.length < n) return [];
  const out: string[] = [];
  for (let i = 0; i <= tokens.length - n; i++) {
    out.push(tokens.slice(i, i + n).join(" "));
  }
  return out;
}

export function jaccardSimilarity(aTokens: string[], bTokens: string[]): number {
  const aSet = new Set(aTokens.map(stemSimple));
  const bSet = new Set(bTokens.map(stemSimple));
  if (aSet.size === 0 || bSet.size === 0) return 0;
  let intersection = 0;
  for (const item of aSet) {
    if (bSet.has(item)) intersection += 1;
  }
  const union = aSet.size + bSet.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function bigramsDiceSimilarity(a: string, b: string): number {
  const s1 = normalizeForMatch(a).replace(/\s+/g, "");
  const s2 = normalizeForMatch(b).replace(/\s+/g, "");
  if (s1.length < 2 || s2.length < 2) return s1 === s2 ? 1 : 0;
  if (s1 === s2) return 1;

  const map1 = new Map<string, number>();
  for (let i = 0; i < s1.length - 1; i++) {
    const bg = s1.slice(i, i + 2);
    map1.set(bg, (map1.get(bg) ?? 0) + 1);
  }
  let hits = 0;
  for (let i = 0; i < s2.length - 1; i++) {
    const bg = s2.slice(i, i + 2);
    const count = map1.get(bg) ?? 0;
    if (count > 0) {
      hits += 1;
      map1.set(bg, count - 1);
    }
  }
  return (2 * hits) / (s1.length - 1 + (s2.length - 1));
}

export function hasPhraseOrSemanticMatch(
  text: string,
  exactPhrases: string[],
  fuzzyThreshold = 0.84
): boolean {
  const norm = normalizeForMatch(text);
  for (const phrase of exactPhrases) {
    const p = phrase.toLowerCase();
    if (norm.includes(p)) return true;
  }

  const tokens = tokenize(text, false);
  const bigrams = generateNgrams(tokens, 2);
  const trigrams = generateNgrams(tokens, 3);
  const candidates = [...tokens, ...bigrams, ...trigrams];

  for (const phrase of exactPhrases) {
    if (phrase.length < 5) continue;
    for (const candidate of candidates) {
      if (Math.abs(candidate.length - phrase.length) > 4) continue;
      if (bigramsDiceSimilarity(candidate, phrase) >= fuzzyThreshold) {
        return true;
      }
    }
  }
  return false;
}

export function hasUsefulContent(text: string): boolean {
  const clean = normalizeForMatch(text);
  if (clean.length < 5) return false;
  const alphaWords = clean.match(/[a-z]{2,}/g) ?? [];
  if (alphaWords.length === 0) return false;
  const greetingOnly = /^(hi|hello|hey|test|testing|ok|okay|yo|thanks|thank you)+$/i;
  if (alphaWords.length <= 2 && alphaWords.every((w) => greetingOnly.test(w))) {
    return false;
  }
  return true;
}
