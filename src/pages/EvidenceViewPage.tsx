import React, { useMemo, useState } from "react";
import { CheckCircle2, RefreshCw, ShieldCheck } from "lucide-react";
import { useBrief } from "../context/BriefContext";
import {
  CategoryBadge,
  ConfidenceText,
  EvidenceVerificationLabel,
} from "../components/StatusIndicators";
import type { RequirementCategory, RequirementItem } from "../shared/types";

interface TextSegment {
  text: string;
  matchedReqs: RequirementItem[];
}

function buildHighlightedSegments(
  originalInput: string,
  requirements: RequirementItem[]
): TextSegment[] {
  const quotes = requirements
    .filter((r) => r.evidenceVerified && r.evidence.trim().length >= 2)
    .map((r) => ({ req: r, quote: r.evidence.trim() }));

  if (quotes.length === 0) {
    return [{ text: originalInput, matchedReqs: [] }];
  }

  const lowerInput = originalInput.toLowerCase();
  const charMatches: RequirementItem[][] = Array.from(
    { length: originalInput.length },
    () => []
  );

  for (const { req, quote } of quotes) {
    const cleanQuote = quote.replace(/^["']+|["']+$/g, "").trim();
    const idx = lowerInput.indexOf(cleanQuote.toLowerCase());
    if (idx !== -1) {
      for (let i = idx; i < idx + cleanQuote.length && i < originalInput.length; i++) {
        charMatches[i].push(req);
      }
    }
  }

  const segments: TextSegment[] = [];
  let currentText = "";
  let currentReqs: RequirementItem[] = [];

  const sameReqs = (a: RequirementItem[], b: RequirementItem[]) =>
    a.length === b.length && a.every((item, idx) => item.id === b[idx]?.id);

  for (let i = 0; i < originalInput.length; i++) {
    const reqsAtI = charMatches[i];
    if (i === 0) {
      currentText = originalInput[i];
      currentReqs = reqsAtI;
    } else if (sameReqs(currentReqs, reqsAtI)) {
      currentText += originalInput[i];
    } else {
      segments.push({ text: currentText, matchedReqs: currentReqs });
      currentText = originalInput[i];
      currentReqs = reqsAtI;
    }
  }
  if (currentText) {
    segments.push({ text: currentText, matchedReqs: currentReqs });
  }

  return segments;
}

export function EvidenceViewPage() {
  const { analysis, revalidateAnalysis } = useBrief();
  const [selectedReqId, setSelectedReqId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<"all" | RequirementCategory>("all");
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const segments = useMemo(() => {
    if (!analysis) return [];
    return buildHighlightedSegments(analysis.originalInput, analysis.requirements);
  }, [analysis]);

  if (!analysis) return null;

  const filteredRequirements =
    filterCategory === "all"
      ? analysis.requirements
      : analysis.requirements.filter((r) => r.category === filterCategory);

  const handleReverify = async () => {
    setVerifying(true);
    setVerifyMessage(null);
    const result = await revalidateAnalysis();
    setVerifyMessage(result.message);
    setVerifying(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            Evidence Verification
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Every Confirmed requirement must match a verbatim quote inside the original
            client request. Unverified claims are never marked Confirmed.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReverify}
          disabled={verifying}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${verifying ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{verifying ? "Verifying..." : "Verify Evidence Now"}</span>
        </button>
      </div>

      {verifyMessage && (
        <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 flex items-center gap-2.5 text-sm text-emerald-900 dark:text-emerald-200">
          <CheckCircle2
            className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"
            aria-hidden="true"
          />
          <span>{verifyMessage}</span>
        </div>
      )}

      {/* Original Source Text */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Original Client Request (Highlighted Evidence)
            </h2>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-emerald-200 dark:bg-emerald-800 border border-emerald-300 dark:border-emerald-700 inline-block" />
              Confirmed Evidence
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-amber-200 dark:bg-amber-800 border border-amber-300 dark:border-amber-700 inline-block" />
              Unclear Evidence
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
          {segments.map((seg, i) => {
            if (seg.matchedReqs.length === 0) {
              return <React.Fragment key={i}>{seg.text}</React.Fragment>;
            }
            const isSelected = seg.matchedReqs.some((r) => r.id === selectedReqId);
            const hasConfirmed = seg.matchedReqs.some((r) => r.category === "confirmed");
            const highlightStyle = isSelected
              ? "bg-blue-200 dark:bg-blue-800 text-blue-950 dark:text-white ring-2 ring-blue-600"
              : hasConfirmed
                ? "bg-emerald-100 dark:bg-emerald-900/70 text-emerald-950 dark:text-emerald-100 hover:bg-emerald-200 dark:hover:bg-emerald-800"
                : "bg-amber-100 dark:bg-amber-900/70 text-amber-950 dark:text-amber-100 hover:bg-amber-200 dark:hover:bg-amber-800";

            return (
              <mark
                key={i}
                onClick={() => setSelectedReqId(seg.matchedReqs[0].id)}
                title={seg.matchedReqs.map((r) => `${r.name} (${r.category})`).join(" | ")}
                className={`${highlightStyle} px-0.5 rounded cursor-pointer transition-colors`}
              >
                {seg.text}
              </mark>
            );
          })}
        </div>
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
          {(["all", "confirmed", "unclear", "missing"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize transition-colors cursor-pointer ${
                filterCategory === cat
                  ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {selectedReqId && (
          <button
            type="button"
            onClick={() => setSelectedReqId(null)}
            className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Clear highlight selection
          </button>
        )}
      </div>

      {/* Requirement Evidence Ledger */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {filteredRequirements.map((req) => {
            const isSelected = req.id === selectedReqId;
            return (
              <div
                key={req.id}
                onClick={() => setSelectedReqId(req.id === selectedReqId ? null : req.id)}
                className={`p-5 transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-blue-50/60 dark:bg-blue-950/30"
                    : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                      {req.name}
                    </h3>
                    <CategoryBadge category={req.category} />
                  </div>

                  <div className="flex items-center gap-4">
                    <ConfidenceText confidence={req.confidence} />
                    <EvidenceVerificationLabel verified={req.evidenceVerified} />
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-7">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Original Source Sentence
                    </p>
                    {req.evidence ? (
                      <blockquote className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                        “{req.evidence}”
                      </blockquote>
                    ) : (
                      <p className="rounded-lg border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950/50 px-3.5 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                        {req.category === "missing"
                          ? "No source sentence — requirement was identified as missing from the client request."
                          : "No verbatim source sentence verified in original input."}
                      </p>
                    )}
                  </div>

                  <div className="lg:col-span-5">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Classification Rationale
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {req.reason}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
