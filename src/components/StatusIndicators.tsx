import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type {
  ConfidenceLevel,
  PriorityLevel,
  RequirementCategory,
  RiskLevel,
} from "../shared/types";

export function CategoryBadge({ category }: { category: RequirementCategory }) {
  if (category === "confirmed") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 whitespace-nowrap shrink-0">
        <CheckCircle2
          className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400"
          aria-hidden="true"
        />
        Confirmed
      </span>
    );
  }
  if (category === "unclear") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800 whitespace-nowrap shrink-0">
        <AlertTriangle
          className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400"
          aria-hidden="true"
        />
        Unclear
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800 whitespace-nowrap shrink-0">
      <AlertCircle
        className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400"
        aria-hidden="true"
      />
      Missing
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: PriorityLevel }) {
  if (priority === "none") return null;

  if (priority === "high") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800 whitespace-nowrap shrink-0">
        <ShieldAlert
          className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400"
          aria-hidden="true"
        />
        High Priority
      </span>
    );
  }
  if (priority === "medium") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800 whitespace-nowrap shrink-0">
        <AlertTriangle
          className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400"
          aria-hidden="true"
        />
        Medium Priority
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 whitespace-nowrap shrink-0">
      Low Priority
    </span>
  );
}

export function RiskLevelBadge({ risk }: { risk: RiskLevel }) {
  if (risk === "high") {
    return (
      <span className="text-xs font-semibold text-rose-700 dark:text-rose-400 whitespace-nowrap">
        High Risk
      </span>
    );
  }
  if (risk === "medium") {
    return (
      <span className="text-xs font-semibold text-amber-800 dark:text-amber-400 whitespace-nowrap">
        Medium Risk
      </span>
    );
  }
  return (
    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap">
      Low Risk
    </span>
  );
}

export function ConfidenceText({ confidence }: { confidence: ConfidenceLevel }) {
  const label =
    confidence === "high"
      ? "High confidence"
      : confidence === "medium"
        ? "Medium confidence"
        : "Low confidence";

  const color =
    confidence === "high"
      ? "text-slate-700 dark:text-slate-300"
      : confidence === "medium"
        ? "text-slate-600 dark:text-slate-400"
        : "text-amber-800 dark:text-amber-300";

  return <span className={`text-xs font-medium ${color}`}>{label}</span>;
}

export function EvidenceVerificationLabel({ verified }: { verified: boolean }) {
  if (verified) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
        Verified in source
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
      No verbatim source quote
    </span>
  );
}
