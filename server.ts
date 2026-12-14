import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  handleAnalyze,
  handleConfigStatus,
  handleExportPdf,
  handleHealth,
  handleValidate,
  sendError,
} from "./server/controllers.ts";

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

async function createServer() {
  const app = express();
  app.set("trust proxy", true);
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (req, res) => {
    void handleHealth(req, res);
  });

  app.get("/api/config-status", (req, res) => {
    void handleConfigStatus(req, res);
  });

  app.post("/api/analyze", (req, res) => {
    void handleAnalyze(req, res);
  });

  app.post("/api/validate", (req, res) => {
    void handleValidate(req, res);
  });

  app.post("/api/export/pdf", (req, res) => {
    void handleExportPdf(req, res);
  });

  // Unknown /api/* routes always return structured JSON 404
  app.use("/api", (_req, res) => {
    sendError(res, 404, "API_NOT_FOUND", "Requested BriefReady API endpoint was not found.");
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
