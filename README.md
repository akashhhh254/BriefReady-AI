# BriefReady — AI-Powered Project Brief Review & Requirement Clarification

BriefReady converts vague client project requests into structured, evidence-verified project briefs. It separates explicitly confirmed requirements from unclear/conflicting statements and missing specifications, checks every evidence quote verbatim against the original input, ranks clarification questions by risk priority, tracks deliverables, and produces an editable 8-section project brief.

## Core Capabilities

- **3-Way Requirement Classification**: Categorizes requirements into **Confirmed**, **Unclear**, and **Missing** without inventing details or making silent assumptions.
- **Verbatim Evidence Verification**: The backend validates that every Confirmed requirement cites a verbatim substring from the original client request—automatically downgrading unsupported items and stripping fabricated quotes.
- **Smart Client Questions**: Generates non-duplicate clarification questions ranked by **High**, **Medium**, and **Low** priority with 1-click copy.
- **Interactive Deliverables Checklist**: Tracks expected deliverables with completion percentages, custom item creation, and automatic sync to the final brief.
- **Editable Final Project Brief**: 8-section structured brief supporting inline editing, section-level copy, full-brief copy, and `.txt` download.
- **Honest Demo Mode Fallback**: If `GEMINI_API_KEY` is not set on the server, sample test analysis runs in clearly labelled Demo Mode rather than pretending to be live AI.

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router, Lucide React
- **Backend**: Node.js, Express.js, `@google/genai` (`gemini-4-hydrogen` with structured JSON schema)
- **Persistence**: Temporary session-only state (`sessionStorage` + in-memory server handling; no permanent database storage)

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and set your Gemini API key:
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   ```
   *(If omitted, the app runs in clearly labelled Demo Mode for the sample test input.)*

3. **Run in development**:
   ```bash
   npm run dev
   ```
   The Express + Vite server listens on `http://localhost:3000`.

4. **Build and run in production**:
   ```bash
   npm run build
   npm start
   ```

## API Endpoints

- `GET /api/health` — Returns backend health and whether live AI (`GEMINI_API_KEY`) is configured.
- `POST /api/analyze` — Validates input, calls Gemini with structured JSON output + 1 automatic retry on malformed JSON or unsupported evidence, and verifies all evidence quotes.
- `POST /api/validate` — Validates analysis JSON schema, evidence quotes against `originalInput`, and priority sorting.
