import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { analyzeWithGemini, AI_MODEL_NAME, isGeminiConfigured } from "./server/analyzer.ts";
import { buildDemoAnalysis, SAMPLE_CLIENT_INPUT } from "./server/demoData.ts";
import { generateProjectReportPdf } from "./server/pdfExport.ts";
import { normalizeTextForMatch, validateAndVerifyAnalysis } from "./server/validation.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolvePort(): number {
  if (process.env.PORT) return Number(process.env.PORT);
  const idx = process.argv.indexOf("--port");
  if (idx !== -1 && process.argv[idx + 1]) {
    const parsed = Number(process.argv[idx + 1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return 3000;
}

const PORT = resolvePort();
const MAX_INPUT_LENGTH = 8000;

async function createServer() {
  const app = express();

  app.use(express.json({ limit: "1mb" }));

  // Health endpoint
  app.get("/api/health", (_req, res) => {
    const aiConfigured = isGeminiConfigured();
    res.json({
      status: "ok",
      aiConfigured,
      mode: aiConfigured ? "live-ai" : "demo",
      model: AI_MODEL_NAME,
      timestamp: new Date().toISOString(),
    });
  });

  // Analyze client project request
  app.post("/api/analyze", async (req, res) => {
    try {
      const rawInput = typeof req.body?.input === "string" ? req.body.input : "";
      const input = rawInput.trim();
      const useDemo = Boolean(req.body?.useDemo);

      if (!input) {
        res.status(400).json({
          error: "Please enter a client project request before running analysis.",
          code: "EMPTY_INPUT",
        });
        return;
      }

      if (input.length < 10) {
        res.status(400).json({
          error: "Please provide at least 10 characters so requirements can be meaningfully analyzed.",
          code: "INPUT_TOO_SHORT",
        });
        return;
      }

      if (input.length > MAX_INPUT_LENGTH) {
        res.status(400).json({
          error: `Client request exceeds the ${MAX_INPUT_LENGTH}-character limit for MVP analysis.`,
          code: "INPUT_TOO_LONG",
        });
        return;
      }

      const aiConfigured = isGeminiConfigured();

      if (useDemo || !aiConfigured) {
        const isSampleInput =
          normalizeTextForMatch(input) === normalizeTextForMatch(SAMPLE_CLIENT_INPUT);

        if (useDemo || isSampleInput) {
          const demo = buildDemoAnalysis(isSampleInput ? input : SAMPLE_CLIENT_INPUT);
          if (!isSampleInput && useDemo) {
            demo.notice =
              "Demo Mode: Showing the pre-built sample analysis dataset (custom inputs run through live AI analysis).";
          }
          res.json(demo);
          return;
        }

        res.status(503).json({
          error:
            "Live AI analysis is currently unavailable because GEMINI_API_KEY is not configured on the server. Use the sample demo mode or configure GEMINI_API_KEY in Settings > Secrets.",
          code: "AI_UNAVAILABLE",
          demoAvailable: true,
        });
        return;
      }

      const analysis = await analyzeWithGemini(input);
      res.json(analysis);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred during analysis.";

      if (message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED")) {
        res.status(502).json({
          error:
            "The AI provider rejected the configured GEMINI_API_KEY. Please verify your key in Settings > Secrets.",
          code: "AI_AUTH_ERROR",
          demoAvailable: true,
        });
        return;
      }

      if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
        res.status(429).json({
          error:
            "AI provider rate limit or quota reached. Please wait a moment and try again.",
          code: "AI_QUOTA_ERROR",
          demoAvailable: true,
        });
        return;
      }

      if (
        message.includes("UNAVAILABLE") ||
        message.includes("503") ||
        message.includes("MODEL_TIMEOUT")
      ) {
        res.status(503).json({
          error:
            "The AI model is temporarily busy. Please retry in a moment or click below to load Sample Demo Mode.",
          code: "AI_TEMPORARILY_UNAVAILABLE",
          demoAvailable: true,
        });
        return;
      }

      res.status(502).json({
        error: `AI analysis could not be completed: ${message}`,
        code: "AI_ANALYSIS_FAILED",
        demoAvailable: true,
      });
    }
  });

  // Validate analysis payload, JSON schema, and verbatim evidence
  app.post("/api/validate", (req, res) => {
    const originalInput =
      typeof req.body?.originalInput === "string" ? req.body.originalInput.trim() : "";
    const payload = req.body?.analysis;

    if (!originalInput) {
      res.status(400).json({
        valid: false,
        errors: ["originalInput is required for evidence verification."],
      });
      return;
    }

    const mode = payload?.mode === "demo" ? "demo" : "live-ai";
    const outcome = validateAndVerifyAnalysis(payload, originalInput, mode, payload?.notice);

    if (!outcome.schemaValid || !outcome.analysis) {
      res.status(422).json({
        valid: false,
        errors: outcome.errors,
        warnings: outcome.warnings,
      });
      return;
    }

    res.json({
      valid: outcome.valid,
      errors: outcome.errors,
      warnings: outcome.warnings,
      downgradedCount: outcome.downgradedCount,
      verifiedEvidenceCount: outcome.verifiedEvidenceCount,
      verifiedAnalysis: outcome.analysis,
    });
  });

  // Generate multi-page PDF report from current edited brief and analysis
  app.post("/api/export/pdf", async (req, res) => {
    try {
      const analysis = req.body?.analysis;
      const editedBrief = req.body?.editedBrief;
      const preferences = req.body?.preferences;

      if (!analysis || typeof analysis !== "object" || !editedBrief || typeof editedBrief !== "object") {
        res.status(400).json({
          error: "Valid analysis and editedBrief objects are required to export PDF.",
        });
        return;
      }

      const mode = analysis.mode === "demo" ? "demo" : "live-ai";
      const originalInput =
        typeof analysis.originalInput === "string" ? analysis.originalInput : "";

      const outcome = validateAndVerifyAnalysis(analysis, originalInput, mode, analysis.notice);
      if (!outcome.schemaValid || !outcome.analysis) {
        res.status(422).json({
          error: "Analysis payload failed validation before PDF export.",
          details: outcome.errors,
        });
        return;
      }

      // Preserve user's edited checklist completion state, custom items, and question answers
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
        editedBrief,
        preferences
      );
      const rawTitle = String(editedBrief.projectTitle || mergedAnalysis.projectTitle || "project-brief");
      const slug = rawTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="briefready-${slug || "report"}.pdf"`
      );
      res.setHeader("Content-Length", String(pdfBuffer.length));
      res.send(pdfBuffer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to generate PDF report.";
      res.status(500).json({ error: `PDF generation failed: ${msg}` });
    }
  });

  // Unknown /api/* routes should always return structured JSON 404
  app.use("/api", (_req, res) => {
    res.status(404).json({
      error: "Requested BriefReady API endpoint was not found.",
      code: "API_NOT_FOUND",
    });
  });

  // Serve Vite dev middleware in development or static dist/ in production
  const distDir = path.resolve(__dirname, "dist");
  const isProd = process.env.NODE_ENV === "production" && fs.existsSync(distDir);

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`BriefReady server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start BriefReady server:", err);
  process.exit(1);
});
