# BriefReady — AI-Powered Project Brief Review & Requirement Clarification

BriefReady converts vague client project requests into structured, evidence-verified project briefs using Google Gemini AI. It separates explicitly confirmed requirements from unclear/conflicting statements and missing specifications, verifies every evidence quote verbatim against the original client input on the backend, ranks clarification questions by project impact, tracks deliverables, generates an editable 14-section project brief, and exports a multi-page executive PDF report.

## Core Capabilities

- **3-Way Requirement Classification**: Categorizes requirements into **Confirmed**, **Unclear**, and **Missing** without inventing details or making silent assumptions.
- **Strict Verbatim Evidence Verification**: The backend verifies that every Confirmed requirement cites a verbatim substring from the original client request—automatically downgrading unsupported claims and setting `evidence: null` for Missing requirements.
- **Project Health Score & Risk Analysis**: Scores brief readiness (0–100 across 6 dimensions), flags conflicts and ambiguities, and estimates complexity tier.
- **Smart Client Questions**: Generates non-duplicate clarification questions ranked by **High**, **Medium**, and **Low** priority with inline client answer capture.
- **Interactive Deliverables Checklist**: Tracks expected deliverables with completion percentages and automatic sync to the final brief and PDF export.
- **Editable Final Project Brief & PDF Export**: 14-section structured brief supporting inline editing, live preview, `.txt` export, and a genuine multi-page selectable PDF report (`pdfkit`).

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router, Motion, Lucide React
- **Backend (Vercel Serverless + Local Express)**: Vercel Node.js Serverless Functions (`/api/*`) + Express local dev/prod server (`server.ts`) sharing unified controllers (`server/controllers.ts`)
- **AI Integration**: `@google/genai` (`gemini-4-hydrogen` default via `GEMINI_MODEL`, with `gemini-3.5-flash-lite` fallback) using structured JSON schema output
- **PDF Generation**: `pdfkit` multi-page A4 vector PDF generator

## Vercel Deployment & Environment Variables

Configure these environment variables in **Vercel Dashboard > Project Settings > Environment Variables**:

- `GEMINI_API_KEY` — Your server-side Google Gemini API key (required).
- `GEMINI_MODEL` — Supported Gemini model name (optional; defaults to `gemini-4-hydrogen`).

`vercel.json` builds the Vite SPA to `dist/`, routes `/api/*` directly to Vercel Serverless Functions (`api/health.ts`, `api/config-status.ts`, `api/analyze.ts`, `api/validate.ts`, `api/export/pdf.ts`), and rewrites SPA routes (`/((?!api/).*)`) to `/index.html`.

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and set `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`).

3. **Run in development**:
   ```bash
   npm run dev
   ```

4. **Build and run in production**:
   ```bash
   npm run build
   npm start
   ```

## API Endpoints

- `GET /api/health` — Returns backend status (`online`) and whether `GEMINI_API_KEY` is configured.
- `GET /api/config-status` — Returns safe server configuration, active model, and input limits (never exposes secrets).
- `POST /api/analyze` — Validates input, calls Gemini with structured JSON schema + automatic schema-correction retry, and verifies all evidence quotes verbatim.
- `POST /api/validate` — Validates analysis JSON schema and verbatim evidence quotes against `originalInput`.
- `POST /api/export/pdf` — Validates payload and generates a multi-page selectable PDF report reflecting the user's latest edits.
