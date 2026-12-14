# BriefReady — Independent Project Brief Review & Requirement Clarification

BriefReady converts vague client project requests into structured, evidence-verified project briefs using the **built-in BriefReady Intelligence Engine**—with **zero external AI API dependencies and zero API keys required**.

It separates explicitly confirmed requirements from unclear/conflicting statements and missing specifications, verifies every evidence quote verbatim against the original client input on the backend, detects contradictions, ranks clarification questions by impact, supports interactive client-answer re-analysis, tracks deliverables, generates an editable 14-section project brief, and exports a multi-page executive PDF report.

## Core Capabilities

- **Zero External AI Dependency**: 100% self-contained NLP, segmentation, dictionary matching, semantic phrase similarity, contradiction detection, and deterministic scoring engine (`server/engine/`).
- **3-Way Requirement Classification**: Categorizes requirements across 15 domains into **Confirmed**, **Unclear**, and **Missing** without inventing details or making silent assumptions.
- **Strict Verbatim Evidence Verification**: Verifies that every Confirmed requirement cites a verbatim substring from the original client request (or a separately labeled Client Answer)—automatically downgrading unsupported claims and setting `evidence: null` for Missing requirements.
- **Interactive Client Questionnaire & Re-Analysis**: Record typed client answers (`text`, `date`, `number`, `select`) and click **Apply Answers & Re-Analyze** to recalculate requirements, Health Score, risks, and the final brief while keeping original client text strictly distinct from follow-up answers.
- **Project Health Score & Risk Analysis**: Scores brief readiness (0–100 across 6 dimensions), flags conflicts and ambiguities, and estimates complexity tier.
- **Editable Final Project Brief & 17-Section PDF Export**: 14-section structured brief supporting inline editing, live preview, `.txt` export, and a genuine multi-page selectable PDF report (`pdfkit`).

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router, Motion, Lucide React
- **Backend (Vercel Serverless + Local Express)**: Vercel Node.js Serverless Functions (`/api/*`) + Express local dev/prod server (`server.ts`) sharing unified controllers (`server/controllers.ts`)
- **Analysis Engine**: Built-in `BriefReady Intelligence Engine` (`server/engine/*.ts`)
- **PDF Generation**: `pdfkit` multi-page A4 vector PDF generator

## Vercel Deployment (Zero AI Env Vars Required)

BriefReady works out-of-the-box on Vercel with **no `GEMINI_API_KEY`, `OPENAI_API_KEY`, or external AI secrets needed**.

`vercel.json` builds the Vite SPA to `dist/`, routes `/api/*` directly to Vercel Serverless Functions (`api/health.ts`, `api/config-status.ts`, `api/analyze.ts`, `api/validate.ts`, `api/export/pdf.ts`), and rewrites SPA routes (`/((?!api/).*)`) to `/index.html`.

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run in development**:
   ```bash
   npm run dev
   ```

3. **Build and run in production**:
   ```bash
   npm run build
   npm start
   ```

## API Endpoints

- `GET /api/health` — Returns backend status (`online`) and `BriefReady Intelligence Engine` status (`externalApiDependency: false`).
- `GET /api/config-status` — Returns engine capabilities, input limits, and `envVarsRequired: []`.
- `POST /api/analyze` — Accepts `{ input, clientAnswers? }`, runs the modular BriefReady Intelligence Engine, and verifies all evidence quotes verbatim.
- `POST /api/validate` — Validates analysis JSON schema and verbatim evidence quotes against `originalInput`.
- `POST /api/export/pdf` — Validates payload and generates a multi-page selectable PDF report reflecting the user's latest edits and client answers.
