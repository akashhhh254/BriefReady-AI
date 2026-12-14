import React, { createContext, useContext, useEffect, useState } from "react";
import type {
  AnalysisResult,
  ClientQuestion,
  DeliverableItem,
  FinalBriefSections,
  HealthResponse,
  QuestionPriority,
  WorkspacePreferences,
} from "../shared/types";

export interface SessionEntry {
  analysis: AnalysisResult;
  editedBrief: FinalBriefSections;
}

export interface ToastItem {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface BriefContextValue {
  history: SessionEntry[];
  activeId: string | null;
  analysis: AnalysisResult | null;
  editedBrief: FinalBriefSections | null;
  draftInput: string;
  setDraftInput: (val: string) => void;
  preferences: WorkspacePreferences;
  updatePreferences: (updates: Partial<WorkspacePreferences>) => void;
  health: HealthResponse | null;
  refreshHealth: () => Promise<void>;
  isAnalyzing: boolean;
  isExportingPdf: boolean;
  analyzeError: { message: string; demoAvailable?: boolean } | null;
  clearError: () => void;
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastItem["type"]) => void;
  dismissToast: (id: string) => void;
  runAnalysis: (input: string, options?: { useDemo?: boolean }) => Promise<boolean>;
  selectHistoryAnalysis: (id: string) => void;
  deleteHistoryAnalysis: (id: string) => void;
  revalidateAnalysis: () => Promise<{ valid: boolean; message: string }>;
  updateQuestion: (id: string, updates: Partial<ClientQuestion>) => void;
  addCustomQuestion: (
    question: string,
    relatedRequirement: string,
    reason: string,
    priority: QuestionPriority
  ) => void;
  deleteQuestion: (id: string) => void;
  toggleDeliverable: (id: string) => void;
  updateDeliverable: (id: string, name: string, description: string) => void;
  addCustomDeliverable: (name: string, description: string) => void;
  removeDeliverable: (id: string) => void;
  updateBriefField: <K extends keyof FinalBriefSections>(
    field: K,
    value: FinalBriefSections[K]
  ) => void;
  resetBriefToGenerated: () => void;
  downloadPdfReport: () => Promise<void>;
  clearSession: () => void;
}

const BriefContext = createContext<BriefContextValue | undefined>(undefined);

const SESSION_HISTORY_KEY = "briefready_session_history_v3";
const SESSION_ACTIVE_KEY = "briefready_session_active_v3";
const SESSION_PREFS_KEY = "briefready_session_prefs_v3";

const DEFAULT_PREFERENCES: WorkspacePreferences = {
  preparedBy: "",
  organizationName: "",
  includeEvidenceInPdf: true,
};

export function BriefProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<SessionEntry[]>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_HISTORY_KEY);
      return saved ? (JSON.parse(saved) as SessionEntry[]) : [];
    } catch {
      return [];
    }
  });

  const [activeId, setActiveId] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(SESSION_ACTIVE_KEY);
    } catch {
      return null;
    }
  });

  const [preferences, setPreferences] = useState<WorkspacePreferences>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_PREFS_KEY);
      return saved
        ? { ...DEFAULT_PREFERENCES, ...(JSON.parse(saved) as Partial<WorkspacePreferences>) }
        : DEFAULT_PREFERENCES;
    } catch {
      return DEFAULT_PREFERENCES;
    }
  });

  const [draftInput, setDraftInput] = useState<string>("");
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<{
    message: string;
    demoAvailable?: boolean;
  } | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const activeEntry =
    history.find((entry) => entry.analysis.id === activeId) ?? history[0] ?? null;
  const analysis = activeEntry?.analysis ?? null;
  const editedBrief = activeEntry?.editedBrief ?? null;

  const refreshHealth = async () => {
    try {
      const res = await fetch("/api/health");
      if (res.ok) {
        const data = (await res.json()) as HealthResponse;
        setHealth(data);
      }
    } catch {
      // Ignore silent health poll failure
    }
  };

  useEffect(() => {
    refreshHealth();
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      if (activeId) {
        sessionStorage.setItem(SESSION_ACTIVE_KEY, activeId);
      } else {
        sessionStorage.removeItem(SESSION_ACTIVE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [activeId]);

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_PREFS_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage errors
    }
  }, [preferences]);

  const updatePreferences = (updates: Partial<WorkspacePreferences>) => {
    setPreferences((prev) => ({ ...prev, ...updates }));
  };

  const showToast = (message: string, type: ToastItem["type"] = "success") => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const clearError = () => setAnalyzeError(null);

  const mutateActiveEntry = (updater: (entry: SessionEntry) => SessionEntry) => {
    if (!activeEntry) return;
    const targetId = activeEntry.analysis.id;
    setHistory((prev) =>
      prev.map((item) => (item.analysis.id === targetId ? updater(item) : item))
    );
  };

  const postAnalyzeWithRetry = async (
    input: string,
    useDemo: boolean
  ): Promise<Response> => {
    const attemptFetch = async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 90000);
      try {
        return await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ input, useDemo }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeoutId);
      }
    };

    try {
      return await attemptFetch();
    } catch (err) {
      // Retry once on transient connection error (unless explicitly aborted)
      if (err instanceof Error && err.name === "AbortError") {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 600));
      return await attemptFetch();
    }
  };

  const runAnalysis = async (
    input: string,
    options?: { useDemo?: boolean }
  ): Promise<boolean> => {
    setIsAnalyzing(true);
    setAnalyzeError(null);

    try {
      const response = await postAnalyzeWithRetry(input, Boolean(options?.useDemo));
      const rawText = await response.text();
      let data: Record<string, unknown> | null = null;
      try {
        data = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        data = null;
      }

      if (!response.ok || !data) {
        if (options?.useDemo && response.status === 404) {
          const { buildClientFallbackSample } = await import("../shared/sampleFallback");
          const demoResult = buildClientFallbackSample(input);
          const newEntry: SessionEntry = {
            analysis: demoResult,
            editedBrief: structuredClone(demoResult.finalBrief),
          };
          setHistory((prev) => [newEntry, ...prev].slice(0, 15));
          setActiveId(demoResult.id);
          setDraftInput(demoResult.originalInput);
          showToast("Sample Demo analysis loaded.", "info");
          return true;
        }

        const fallbackMsg =
          response.status === 404
            ? "The BriefReady analysis API (/api/analyze) returned HTTP 404. Verify the full-stack server is running, or load Sample Demo Mode below."
            : `Server returned HTTP ${response.status} while analyzing the request.`;

        setAnalyzeError({
          message:
            (typeof data?.error === "string" && data.error) || fallbackMsg,
          demoAvailable:
            typeof data?.demoAvailable === "boolean" ? data.demoAvailable : true,
        });
        return false;
      }

      const result = data as unknown as AnalysisResult;
      const newEntry: SessionEntry = {
        analysis: result,
        editedBrief: structuredClone(result.finalBrief),
      };

      setHistory((prev) => [newEntry, ...prev].slice(0, 15));
      setActiveId(result.id);
      setDraftInput(result.originalInput);
      showToast(
        result.mode === "demo"
          ? "Sample Demo analysis loaded."
          : "Project analysis completed and verified.",
        "success"
      );
      return true;
    } catch (err) {
      const isAbort = err instanceof Error && err.name === "AbortError";
      setAnalyzeError({
        message: isAbort
          ? "The analysis request timed out. Please try again or run Sample Demo Mode."
          : "Unable to reach the BriefReady analysis server. Please retry or run Sample Demo Mode.",
        demoAvailable: true,
      });
      return false;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const selectHistoryAnalysis = (id: string) => {
    const found = history.find((item) => item.analysis.id === id);
    if (found) {
      setActiveId(found.analysis.id);
      setDraftInput(found.analysis.originalInput);
      showToast(`Opened "${found.analysis.projectTitle}"`, "info");
    }
  };

  const deleteHistoryAnalysis = (id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.analysis.id !== id);
      if (activeId === id) {
        setActiveId(next[0]?.analysis.id ?? null);
      }
      return next;
    });
    showToast("Analysis removed from session history.", "info");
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
      mutateActiveEntry((entry) => ({
        ...entry,
        analysis: {
          ...verified,
          id: entry.analysis.id,
          deliverables: entry.analysis.deliverables,
          clientQuestions: entry.analysis.clientQuestions,
        },
      }));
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

  const syncQuestionsToBrief = (
    questions: ClientQuestion[],
    brief: FinalBriefSections
  ): FinalBriefSections => ({
    ...brief,
    clientQuestions: questions.map((q) => {
      const ans = q.answer?.trim() ? ` — Answer: ${q.answer.trim()}` : "";
      return `[${q.priority.toUpperCase()}] ${q.question}${ans}`;
    }),
  });

  const updateQuestion = (id: string, updates: Partial<ClientQuestion>) => {
    mutateActiveEntry((entry) => {
      const nextQuestions = entry.analysis.clientQuestions.map((q) =>
        q.id === id ? { ...q, ...updates } : q
      );
      return {
        analysis: { ...entry.analysis, clientQuestions: nextQuestions },
        editedBrief: syncQuestionsToBrief(nextQuestions, entry.editedBrief),
      };
    });
  };

  const addCustomQuestion = (
    question: string,
    relatedRequirement: string,
    reason: string,
    priority: QuestionPriority
  ) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    const newQ: ClientQuestion = {
      id: `q-custom-${Date.now()}`,
      question: trimmed,
      relatedRequirement: relatedRequirement.trim() || "General Scope",
      reason: reason.trim() || "Added during project review.",
      priority,
      answer: "",
      isCustom: true,
    };
    mutateActiveEntry((entry) => {
      const nextQuestions = [...entry.analysis.clientQuestions, newQ];
      return {
        analysis: { ...entry.analysis, clientQuestions: nextQuestions },
        editedBrief: syncQuestionsToBrief(nextQuestions, entry.editedBrief),
      };
    });
    showToast("Custom question added.", "success");
  };

  const deleteQuestion = (id: string) => {
    mutateActiveEntry((entry) => {
      const nextQuestions = entry.analysis.clientQuestions.filter((q) => q.id !== id);
      return {
        analysis: { ...entry.analysis, clientQuestions: nextQuestions },
        editedBrief: syncQuestionsToBrief(nextQuestions, entry.editedBrief),
      };
    });
    showToast("Question removed.", "info");
  };

  const syncDeliverablesToBrief = (
    nextDeliverables: DeliverableItem[],
    brief: FinalBriefSections
  ): FinalBriefSections => ({
    ...brief,
    expectedDeliverables: nextDeliverables.map(
      (d) => `${d.completed ? "[Done] " : ""}${d.name}: ${d.description}`
    ),
  });

  const toggleDeliverable = (id: string) => {
    mutateActiveEntry((entry) => {
      const nextDeliverables = entry.analysis.deliverables.map((d) =>
        d.id === id ? { ...d, completed: !d.completed } : d
      );
      return {
        analysis: { ...entry.analysis, deliverables: nextDeliverables },
        editedBrief: syncDeliverablesToBrief(nextDeliverables, entry.editedBrief),
      };
    });
  };

  const updateDeliverable = (id: string, name: string, description: string) => {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    mutateActiveEntry((entry) => {
      const nextDeliverables = entry.analysis.deliverables.map((d) =>
        d.id === id
          ? {
              ...d,
              name: trimmedName,
              description: description.trim() || trimmedName,
            }
          : d
      );
      return {
        analysis: { ...entry.analysis, deliverables: nextDeliverables },
        editedBrief: syncDeliverablesToBrief(nextDeliverables, entry.editedBrief),
      };
    });
    showToast("Deliverable updated.", "success");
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
    mutateActiveEntry((entry) => {
      const nextDeliverables = [...entry.analysis.deliverables, newItem];
      return {
        analysis: { ...entry.analysis, deliverables: nextDeliverables },
        editedBrief: syncDeliverablesToBrief(nextDeliverables, entry.editedBrief),
      };
    });
    showToast("Deliverable added.", "success");
  };

  const removeDeliverable = (id: string) => {
    mutateActiveEntry((entry) => {
      const nextDeliverables = entry.analysis.deliverables.filter((d) => d.id !== id);
      return {
        analysis: { ...entry.analysis, deliverables: nextDeliverables },
        editedBrief: syncDeliverablesToBrief(nextDeliverables, entry.editedBrief),
      };
    });
    showToast("Deliverable removed.", "info");
  };

  const updateBriefField = <K extends keyof FinalBriefSections>(
    field: K,
    value: FinalBriefSections[K]
  ) => {
    mutateActiveEntry((entry) => ({
      ...entry,
      editedBrief: { ...entry.editedBrief, [field]: value },
    }));
  };

  const resetBriefToGenerated = () => {
    mutateActiveEntry((entry) => ({
      ...entry,
      editedBrief: structuredClone(entry.analysis.finalBrief),
    }));
    showToast("Brief reset to original verified draft.", "info");
  };

  const downloadPdfReport = async () => {
    if (!analysis || !editedBrief) return;
    setIsExportingPdf(true);
    try {
      const response = await fetch("/api/export/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysis, editedBrief, preferences }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.error || "Failed to generate PDF report.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const slug = (editedBrief.projectTitle || analysis.projectTitle)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `briefready-${slug || "report"}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      showToast("Professional PDF report downloaded.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "PDF export failed.", "error");
    } finally {
      setIsExportingPdf(false);
    }
  };

  const clearSession = () => {
    setHistory([]);
    setActiveId(null);
    setDraftInput("");
    setAnalyzeError(null);
    sessionStorage.removeItem(SESSION_HISTORY_KEY);
    sessionStorage.removeItem(SESSION_ACTIVE_KEY);
    showToast("Temporary session data cleared.", "info");
  };

  return (
    <BriefContext.Provider
      value={{
        history,
        activeId,
        analysis,
        editedBrief,
        draftInput,
        setDraftInput,
        preferences,
        updatePreferences,
        health,
        refreshHealth,
        isAnalyzing,
        isExportingPdf,
        analyzeError,
        clearError,
        toasts,
        showToast,
        dismissToast,
        runAnalysis,
        selectHistoryAnalysis,
        deleteHistoryAnalysis,
        revalidateAnalysis,
        updateQuestion,
        addCustomQuestion,
        deleteQuestion,
        toggleDeliverable,
        updateDeliverable,
        addCustomDeliverable,
        removeDeliverable,
        updateBriefField,
        resetBriefToGenerated,
        downloadPdfReport,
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
