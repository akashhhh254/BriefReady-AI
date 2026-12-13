import React, { createContext, useContext, useEffect, useState } from "react";
import type {
  AnalysisResult,
  DeliverableItem,
  FinalBriefSections,
  HealthResponse,
} from "../shared/types";

interface BriefContextValue {
  analysis: AnalysisResult | null;
  draftInput: string;
  setDraftInput: (val: string) => void;
  health: HealthResponse | null;
  isAnalyzing: boolean;
  analyzeError: { message: string; demoAvailable?: boolean } | null;
  clearError: () => void;
  runAnalysis: (input: string, options?: { useDemo?: boolean }) => Promise<boolean>;
  revalidateAnalysis: () => Promise<{ valid: boolean; message: string }>;
  toggleDeliverable: (id: string) => void;
  addCustomDeliverable: (name: string, description: string) => void;
  removeCustomDeliverable: (id: string) => void;
  editedBrief: FinalBriefSections | null;
  updateBriefField: <K extends keyof FinalBriefSections>(
    field: K,
    value: FinalBriefSections[K]
  ) => void;
  resetBriefToGenerated: () => void;
  clearSession: () => void;
}

const BriefContext = createContext<BriefContextValue | undefined>(undefined);

const SESSION_KEY_ANALYSIS = "briefready_session_analysis_v1";
const SESSION_KEY_BRIEF = "briefready_session_brief_v1";

export function BriefProvider({ children }: { children: React.ReactNode }) {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY_ANALYSIS);
      return saved ? (JSON.parse(saved) as AnalysisResult) : null;
    } catch {
      return null;
    }
  });

  const [editedBrief, setEditedBrief] = useState<FinalBriefSections | null>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY_BRIEF);
      return saved ? (JSON.parse(saved) as FinalBriefSections) : null;
    } catch {
      return null;
    }
  });

  const [draftInput, setDraftInput] = useState<string>("");
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<{
    message: string;
    demoAvailable?: boolean;
  } | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HealthResponse | null) => {
        if (data) setHealth(data);
      })
      .catch(() => {
        // Ignore silent health poll error; UI handles offline errors during actions
      });
  }, []);

  useEffect(() => {
    try {
      if (analysis) {
        sessionStorage.setItem(SESSION_KEY_ANALYSIS, JSON.stringify(analysis));
      } else {
        sessionStorage.removeItem(SESSION_KEY_ANALYSIS);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [analysis]);

  useEffect(() => {
    try {
      if (editedBrief) {
        sessionStorage.setItem(SESSION_KEY_BRIEF, JSON.stringify(editedBrief));
      } else {
        sessionStorage.removeItem(SESSION_KEY_BRIEF);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [editedBrief]);

  const clearError = () => setAnalyzeError(null);

  const runAnalysis = async (
    input: string,
    options?: { useDemo?: boolean }
  ): Promise<boolean> => {
    setIsAnalyzing(true);
    setAnalyzeError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, useDemo: Boolean(options?.useDemo) }),
      });

      const data = await response.json();

      if (!response.ok) {
        setAnalyzeError({
          message: data?.error || "Unable to analyze the project request.",
          demoAvailable: Boolean(data?.demoAvailable),
        });
        return false;
      }

      const result = data as AnalysisResult;
      setAnalysis(result);
      setEditedBrief(structuredClone(result.finalBrief));
      setDraftInput(result.originalInput);
      return true;
    } catch {
      setAnalyzeError({
        message: "Network error while contacting the BriefReady analysis server.",
      });
      return false;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const revalidateAnalysis = async (): Promise<{ valid: boolean; message: string }> => {
    if (!analysis) {
      return { valid: false, message: "No active analysis to validate." };
    }

    try {
      const response = await fetch("/api/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalInput: analysis.originalInput,
          analysis,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.verifiedAnalysis) {
        return {
          valid: false,
          message:
            Array.isArray(data?.errors) && data.errors.length > 0
              ? data.errors.join(" ")
              : "Validation failed.",
        };
      }
      const verified = data.verifiedAnalysis as AnalysisResult;
      // Preserve user deliverable toggle/custom edits
      setAnalysis((prev) =>
        prev
          ? {
              ...verified,
              deliverables: prev.deliverables,
            }
          : verified
      );
      return {
        valid: true,
        message:
          data.downgradedCount > 0
            ? `Verified with ${data.downgradedCount} unverified item(s) downgraded.`
            : `All ${data.verifiedEvidenceCount} source evidence quotes verified verbatim against the client request.`,
      };
    } catch {
      return { valid: false, message: "Could not reach validation endpoint." };
    }
  };

  const syncDeliverablesToBrief = (nextDeliverables: DeliverableItem[]) => {
    setEditedBrief((prev) =>
      prev
        ? {
            ...prev,
            expectedDeliverables: nextDeliverables.map(
              (d) => `${d.completed ? "[Done] " : ""}${d.name}: ${d.description}`
            ),
          }
        : prev
    );
  };

  const toggleDeliverable = (id: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      const nextDeliverables = prev.deliverables.map((d) =>
        d.id === id ? { ...d, completed: !d.completed } : d
      );
      syncDeliverablesToBrief(nextDeliverables);
      return { ...prev, deliverables: nextDeliverables };
    });
  };

  const addCustomDeliverable = (name: string, description: string) => {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    const newItem: DeliverableItem = {
      id: `custom-${Date.now()}`,
      name: trimmedName,
      description: description.trim() || "Custom project deliverable added during review.",
      completed: false,
      isCustom: true,
    };
    setAnalysis((prev) => {
      if (!prev) return prev;
      const nextDeliverables = [...prev.deliverables, newItem];
      syncDeliverablesToBrief(nextDeliverables);
      return { ...prev, deliverables: nextDeliverables };
    });
  };

  const removeCustomDeliverable = (id: string) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      const nextDeliverables = prev.deliverables.filter((d) => d.id !== id);
      syncDeliverablesToBrief(nextDeliverables);
      return { ...prev, deliverables: nextDeliverables };
    });
  };

  const updateBriefField = <K extends keyof FinalBriefSections>(
    field: K,
    value: FinalBriefSections[K]
  ) => {
    setEditedBrief((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  const resetBriefToGenerated = () => {
    if (!analysis) return;
    setEditedBrief(structuredClone(analysis.finalBrief));
  };

  const clearSession = () => {
    setAnalysis(null);
    setEditedBrief(null);
    setDraftInput("");
    setAnalyzeError(null);
    sessionStorage.removeItem(SESSION_KEY_ANALYSIS);
    sessionStorage.removeItem(SESSION_KEY_BRIEF);
  };

  return (
    <BriefContext.Provider
      value={{
        analysis,
        draftInput,
        setDraftInput,
        health,
        isAnalyzing,
        analyzeError,
        clearError,
        runAnalysis,
        revalidateAnalysis,
        toggleDeliverable,
        addCustomDeliverable,
        removeCustomDeliverable,
        editedBrief,
        updateBriefField,
        resetBriefToGenerated,
        clearSession,
      }}
    >
      {children}
    </BriefContext.Provider>
  );
}

export function useBrief() {
  const ctx = useContext(BriefContext);
  if (!ctx) {
    throw new Error("useBrief must be used within BriefProvider");
  }
  return ctx;
}
