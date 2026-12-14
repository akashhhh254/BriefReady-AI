import type { IncomingMessage } from "http";
import type { ClientAnswerInput } from "../src/shared/types.ts";
import { analyzeProjectRequest, EngineHttpError } from "./engine/analysisEngine.ts";
import { generateProjectReportPdf } from "./pdfExport.ts";
import { validateAndVerifyAnalysis } from "./validation.ts";

export const MIN_INPUT_LENGTH = 5;
export const MAX_INPUT_LENGTH = 8000;
export const REQUEST_TIMEOUT_MS = 15000;
export const ENGINE_VERSION = "2.0.0";

export interface ApiRequestLike {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  socket?: { remoteAddress?: string | null };
  on?: IncomingMessage["on"];
}

export interface ApiResponseLike {
  status: (code: number) => ApiResponseLike;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => unknown;
  send?: (body: unknown) => void;
  end?: (chunk?: unknown) => void;
  statusCode?: number;
}

// Lightweight in-memory per-instance rate limiter (60 requests per 60s per client IP)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 60;
const rateBuckets = new Map<string, number[]>();

function getClientIp(req: ApiRequestLike): string {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) {
    return fwd.split(",")[0].trim();
  }
  if (Array.isArray(fwd) && fwd[0]) {
    return fwd[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

function checkRateLimit(req: ApiRequestLike): { allowed: boolean; retryAfterSec: number } {
  const ip = getClientIp(req);
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );

  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000));
    rateBuckets.set(ip, timestamps);
    return { allowed: false, retryAfterSec };
  }

  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  return { allowed: true, retryAfterSec: 0 };
}

export function setApiSecurityHeaders(res: ApiResponseLike): void {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store, max-age=0");
}

export function sendError(
  res: ApiResponseLike,
  status: number,
  code: string,
  message: string,
  details?: string[]
): void {
  setApiSecurityHeaders(res);
  res.status(status).json({
    success: false,
    error: {
      code,
      message,
      ...(details && details.length > 0 ? { details } : {}),
    },
  });
}

function sendBinary(res: ApiResponseLike, buf: Buffer): void {
  if (typeof res.send === "function") {
    res.send(buf);
    return;
  }
  if (typeof res.end === "function") {
    res.end(buf);
    return;
  }
  res.status(200).json({ error: "Binary response unsupported by runtime." });
}

export async function parseJsonBody(
  req: ApiRequestLike,
  maxBytes = 1_048_576
): Promise<Record<string, unknown>> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
      return req.body as Record<string, unknown>;
    }
    if (typeof req.body === "string") {
      try {
        const parsed = JSON.parse(req.body);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          return parsed as Record<string, unknown>;
        }
      } catch {
        throw new EngineHttpError(400, "INVALID_JSON", "Request body must be valid JSON.");
      }
    }
  }

  if (typeof req.on !== "function") {
    return {};
  }

  const raw = await new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on!("data", (chunk: Buffer | string) => {
      const buf = typeof chunk === "string" ? Buffer.from(chunk) : chunk;
      total += buf.length;
      if (total > maxBytes) {
        reject(
          new EngineHttpError(
            413,
            "PAYLOAD_TOO_LARGE",
            "Request body exceeds maximum allowed size."
          )
        );
        return;
      }
      chunks.push(buf);
    });
    req.on!("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on!("error", () =>
      reject(new EngineHttpError(400, "INVALID_REQUEST_BODY", "Unable to read request body."))
    );
  });

  if (!raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new EngineHttpError(400, "INVALID_JSON", "Request body must be a JSON object.");
    }
    return parsed as Record<string, unknown>;
  } catch (err) {
    if (err instanceof EngineHttpError) throw err;
    throw new EngineHttpError(400, "INVALID_JSON", "Request body contains invalid JSON.");
  }
}

function sanitizeClientAnswers(raw: unknown): ClientAnswerInput[] {
  if (!Array.isArray(raw)) return [];
  const out: ClientAnswerInput[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const obj = item as Record<string, unknown>;
    const answer = typeof obj.answer === "string" ? obj.answer.trim().slice(0, 1000) : "";
    if (!answer) continue;
    out.push({
      id: typeof obj.id === "string" ? obj.id.slice(0, 80) : `ans-${out.length + 1}`,
      question: typeof obj.question === "string" ? obj.question.slice(0, 400) : "",
      relatedRequirement:
        typeof obj.relatedRequirement === "string"
          ? obj.relatedRequirement.slice(0, 200)
          : "Clarification",
      answer,
      ...(typeof obj.answerType === "string" ? { answerType: obj.answerType.slice(0, 40) } : {}),
    });
  }
  return out;
}

export async function handleHealth(req: ApiRequestLike, res: ApiResponseLike): Promise<void> {
  if (req.method && req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    sendError(res, 405, "METHOD_NOT_ALLOWED", "Use GET for /api/health.");
    return;
  }
  setApiSecurityHeaders(res);
  res.status(200).json({
    success: true,
    status: "healthy",
    backend: "online",
    engine: "BriefReady Intelligence Engine",
    externalApiDependency: false,
    version: ENGINE_VERSION,
    message: "BriefReady Intelligence Engine is online with zero external AI dependencies.",
    timestamp: new Date().toISOString(),
  });
}

export async function handleConfigStatus(
  req: ApiRequestLike,
  res: ApiResponseLike
): Promise<void> {
  if (req.method && req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    sendError(res, 405, "METHOD_NOT_ALLOWED", "Use GET for /api/config-status.");
    return;
  }
  setApiSecurityHeaders(res);
  res.status(200).json({
    success: true,
    backend: "online",
    environment: process.env.VERCEL_ENV || process.env.NODE_ENV || "development",
    engine: {
      name: "BriefReady Intelligence Engine",
      mode: "standalone",
      externalApiDependency: false,
      version: ENGINE_VERSION,
      capabilities: [
        "15-domain requirement extraction",
        "Ambiguity & contradiction detection",
        "Strict verbatim evidence verification",
        "6-dimension deterministic Health Score",
        "Client clarification re-analysis",
        "17-section executive PDF export",
      ],
      envVarsRequired: [],
    },
    limits: {
      minInputLength: MIN_INPUT_LENGTH,
      maxInputLength: MAX_INPUT_LENGTH,
      requestTimeoutMs: REQUEST_TIMEOUT_MS,
    },
    pdfExport: "enabled",
    timestamp: new Date().toISOString(),
  });
}

export async function handleAnalyze(req: ApiRequestLike, res: ApiResponseLike): Promise<void> {
  if (req.method && req.method !== "POST") {
    res.setHeader("Allow", "POST");
    sendError(res, 405, "METHOD_NOT_ALLOWED", "Use POST for /api/analyze.");
    return;
  }

  const rate = checkRateLimit(req);
  if (!rate.allowed) {
    res.setHeader("Retry-After", String(rate.retryAfterSec));
    sendError(
      res,
      429,
      "RATE_LIMIT_EXCEEDED",
      `Too many analysis requests. Please wait ${rate.retryAfterSec} seconds and retry.`
    );
    return;
  }

  try {
    const body = await parseJsonBody(req);
    const rawInput = typeof body.input === "string" ? body.input : "";
    const input = rawInput.trim();
    const clientAnswers = sanitizeClientAnswers(body.clientAnswers);

    if (!input) {
      sendError(
        res,
        400,
        "EMPTY_INPUT",
        "Please enter a client project request before running analysis."
      );
      return;
    }

    if (input.length < MIN_INPUT_LENGTH) {
      sendError(
        res,
        400,
        "INPUT_TOO_SHORT",
        `Please provide at least ${MIN_INPUT_LENGTH} characters so requirements can be meaningfully analyzed.`
      );
      return;
    }

    if (input.length > MAX_INPUT_LENGTH) {
      sendError(
        res,
        400,
        "INPUT_TOO_LONG",
        `Client request exceeds the ${MAX_INPUT_LENGTH}-character limit.`
      );
      return;
    }

    const analysis = analyzeProjectRequest(input, clientAnswers);
    setApiSecurityHeaders(res);
    res.status(200).json(analysis);
  } catch (err) {
    if (err instanceof EngineHttpError) {
      sendError(res, err.status, err.code, err.message);
      return;
    }
    const msg =
      err instanceof Error ? err.message : "An unexpected internal error occurred.";
    sendError(res, 500, "INTERNAL_SERVER_ERROR", msg);
  }
}

export async function handleValidate(req: ApiRequestLike, res: ApiResponseLike): Promise<void> {
  if (req.method && req.method !== "POST") {
    res.setHeader("Allow", "POST");
    sendError(res, 405, "METHOD_NOT_ALLOWED", "Use POST for /api/validate.");
    return;
  }

  try {
    const body = await parseJsonBody(req);
    const originalInput =
      typeof body.originalInput === "string" ? body.originalInput.trim() : "";
    const payload = body.analysis;

    if (!originalInput) {
      sendError(
        res,
        400,
        "MISSING_ORIGINAL_INPUT",
        "originalInput is required for evidence verification."
      );
      return;
    }

    const outcome = validateAndVerifyAnalysis(
      payload,
      originalInput,
      typeof (payload as Record<string, unknown> | undefined)?.notice === "string"
        ? String((payload as Record<string, unknown>).notice)
        : undefined
    );

    if (!outcome.schemaValid || !outcome.analysis) {
      sendError(
        res,
        422,
        "VALIDATION_FAILED",
        outcome.errors.join(" ") || "Analysis payload failed schema validation.",
        outcome.errors
      );
      return;
    }

    setApiSecurityHeaders(res);
    res.status(200).json({
      success: true,
      valid: outcome.valid && outcome.downgradedCount === 0,
      errors: outcome.errors,
      warnings: outcome.warnings,
      downgradedCount: outcome.downgradedCount,
      verifiedEvidenceCount: outcome.verifiedEvidenceCount,
      verifiedAnalysis: outcome.analysis,
    });
  } catch (err) {
    if (err instanceof EngineHttpError) {
      sendError(res, err.status, err.code, err.message);
      return;
    }
    sendError(res, 500, "INTERNAL_SERVER_ERROR", "Validation failed unexpectedly.");
  }
}

export async function handleExportPdf(req: ApiRequestLike, res: ApiResponseLike): Promise<void> {
  if (req.method && req.method !== "POST") {
    res.setHeader("Allow", "POST");
    sendError(res, 405, "METHOD_NOT_ALLOWED", "Use POST for /api/export/pdf.");
    return;
  }

  const rate = checkRateLimit(req);
  if (!rate.allowed) {
    res.setHeader("Retry-After", String(rate.retryAfterSec));
    sendError(
      res,
      429,
      "RATE_LIMIT_EXCEEDED",
      `Too many PDF export requests. Please wait ${rate.retryAfterSec} seconds.`
    );
    return;
  }

  try {
    const body = await parseJsonBody(req, 2_097_152);
    const analysis = body.analysis as Record<string, unknown> | undefined;
    const editedBrief = body.editedBrief as Record<string, unknown> | undefined;
    const preferences = body.preferences as Record<string, unknown> | undefined;

    if (!analysis || typeof analysis !== "object" || !editedBrief || typeof editedBrief !== "object") {
      sendError(
        res,
        400,
        "INVALID_EXPORT_PAYLOAD",
        "Valid analysis and editedBrief objects are required to export PDF."
      );
      return;
    }

    const originalInput =
      typeof analysis.originalInput === "string" ? analysis.originalInput.trim() : "";
    if (!originalInput) {
      sendError(
        res,
        400,
        "MISSING_ORIGINAL_INPUT",
        "Original client request text is required to verify evidence before generating PDF."
      );
      return;
    }

    const outcome = validateAndVerifyAnalysis(
      analysis,
      originalInput,
      typeof analysis.notice === "string" ? analysis.notice : undefined
    );

    if (!outcome.schemaValid || !outcome.analysis) {
      sendError(
        res,
        422,
        "INVALID_EXPORT_ANALYSIS",
        "Analysis payload failed validation before PDF export.",
        outcome.errors
      );
      return;
    }

    const mergedAnalysis = {
      ...outcome.analysis,
      deliverables: Array.isArray(analysis.deliverables)
        ? analysis.deliverables
        : outcome.analysis.deliverables,
      clientQuestions: Array.isArray(analysis.clientQuestions)
        ? analysis.clientQuestions
        : outcome.analysis.clientQuestions,
    };

    const pdfBuffer = await generateProjectReportPdf(
      mergedAnalysis,
      editedBrief as unknown as typeof outcome.analysis.finalBrief,
      preferences
    );

    const rawTitle = String(
      editedBrief.projectTitle || mergedAnalysis.projectTitle || "project-brief"
    );
    const slug = rawTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60);

    setApiSecurityHeaders(res);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="briefready-${slug || "report"}.pdf"`
    );
    res.setHeader("Content-Length", String(pdfBuffer.length));
    res.status(200);
    sendBinary(res, pdfBuffer);
  } catch (err) {
    if (err instanceof EngineHttpError) {
      sendError(res, err.status, err.code, err.message);
      return;
    }
    const msg = err instanceof Error ? err.message : "Failed to generate PDF report.";
    sendError(res, 500, "PDF_GENERATION_FAILED", `PDF generation failed: ${msg}`);
  }
}
