import React, { createContext, useContext, useEffect, useState } from "react";
import type {
  AnalysisResult,
  ClientAnswerInput,
  ClientQuestion,
  ConfigStatusResponse,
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

export interface AnalyzeErrorState {
  code?: string;
  status?: number;
  message: string;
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
  configStatus: ConfigStatusResponse | null;
  refreshHealth: () => Promise<void>;
  isAnalyzing: boolean;
  isExportingPdf: boolean;
  analyzeError: AnalyzeErrorState | null;
  clearError: () => void;
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastItem["type"]) => void;
  dismissToast: (id: string) => void;
  runAnalysis: (input: string, clientAnswers?: ClientAnswerInput[]) => Promise<boolean>;
  reanalyzeWithAnswers: () => Promise<boolean>;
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

const SESSION_HISTORY_KEY = "briefready_session_history_v5";
const SESSION_ACTIVE_KEY = "briefready_session_active_v5";
const SESSION_PREFS_KEY = "briefready_session_prefs_v5";

const DEFAULT_PREFERENCES: WorkspacePreferences = {
  preparedBy: "",
  organizationName: "",
  includeEvidenceInPdf: true,
};

function extractApiError(
  data: Record<string, unknown> | null,
  status: number
): AnalyzeErrorState {
  if (data && data.error && typeof data.error === "object" && !Array.isArray(data.error)) {
    const errObj = data.error as Record<string, unknown>;
    const msg =
      typeof errObj.message === "string" && errObj.message.trim()
        ? errObj.message
        : `Server returned HTTP ${status}.`;
    const code = typeof errObj.code === "string" ? errObj.code : undefined;
    return { status, code, message: msg };
  }

  if (data && typeof data.error === "string" && data.error.trim()) {
    return {
      status,
      code: typeof data.code === "string" ? data.code : undefined,
      message: data.error,
    };
  }

  switch (status) {
    case 400:
      return {
        status,
        code: "INVALID_INPUT",
        message: "Invalid project request input. Please check your text and try again.",
      };
    case 404:
      return {
        status,
        code: "API_NOT_FOUND",
        message:
          "The BriefReady analysis endpoint (/api/analyze) was not found (HTTP 404). Verify serverless API routing is deployed.",
      };
    case 422:
      return {
        status,
        code: "INVALID_ANALYSIS_OUTPUT",
        message:
          "The analysis payload failed schema validation. Please check your input and retry.",
      };
    case 429:
      return {
        status,
        code: "RATE_LIMIT_EXCEEDED",
        message: "Rate limit reached. Please wait a moment before retrying analysis.",
      };
    case 504:
      return {
        status,
        code: "REQUEST_TIMEOUT",
        message: "The analysis request timed out. Please retry.",
      };
    default:
      return {
        status,
        code: "INTERNAL_SERVER_ERROR",
        message: `Server returned HTTP ${status} while analyzing the project request.`,
      };
  }
}

function isValidAnalysisResponse(payload: unknown): payload is AnalysisResult {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return false;
  const p = payload as Record<string, unknown>;
  return (
    typeof p.projectTitle === "string" &&
    typeof p.summary === "string" &&
    Array.isArray(p.requirements) &&
    p.healthScore !== null &&
    typeof p.healthScore === "object" &&
    Array.isArray(p.clientQuestions) &&
    Array.isArray(p.deliverables) &&
    p.finalBrief !== null &&
    typeof p.finalBrief === "object"
  );
}

export function BriefProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<SessionEntry[]>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_HISTORY_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved) as SessionEntry[];
      return Array.isArray(parsed)
        ? parsed.filter((e) => e?.analysis?.mode === "briefready-engine")
        : [];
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
  const [configStatus, setConfigStatus] = useState<ConfigStatusResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<AnalyzeErrorState | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const activeEntry =
    history.find((entry) => entry.analysis.id === activeId) ?? history[0] ?? null;
  const analysis = activeEntry?.analysis ?? null;
  const editedBrief = activeEntry?.editedBrief ?? null;

  const refreshHealth = async () => {
    try {
      const [healthRes, configRes] = await Promise.all([
        fetch("/api/health", { cache: "no-store" }),
        fetch("/api/config-status", { cache: "no-store" }).catch(() => null),
      ]);
      if (healthRes.ok) {
        const data = (await healthRes.json()) as HealthResponse;
        setHealth(data);
      } else {
        setHealth(null);
      }
      if (configRes && configRes.ok) {
        const cfg = (await configRes.json()) as ConfigStatusResponse;
        setConfigStatus(cfg);
      }
    } catch {
      setHealth(null);
    }
  };

  useEffect(() => {
    void refreshHealth();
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

  const postAnalyze = async (
    input: string,
    clientAnswers?: ClientAnswerInput[]
  ): Promise<Response> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    try {
      return await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input,
          ...(clientAnswers && clientAnswers.length > 0 ? { clientAnswers } : {}),
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const runAnalysis = async (
    input: string,
    clientAnswers?: ClientAnswerInput[]
  ): Promise<boolean> => {
    setIsAnalyzing(true);
    setAnalyzeError(null);

    try {
      const response = await postAnalyze(input, clientAnswers);
      const rawText = await response.text();
      let data: Record<string, unknown> | null = null;
      try {
        data = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        data = null;
      }

      if (!response.ok || !data) {
        setAnalyzeError(extractApiError(data, response.status));
        return false;
      }

      if (!isValidAnalysisResponse(data)) {
        setAnalyzeError({
          status: 422,
          code: "INVALID_RESPONSE_SCHEMA",
          message:
            "The analysis response was missing required fields. Please retry your request.",
        });
        return false;
      }

      const newEntry: SessionEntry = {
        analysis: data,
        editedBrief: structuredClone(data.finalBrief),
      };

      setHistory((prev) => [newEntry, ...prev].slice(0, 15));
      setActiveId(data.id);
      setDraftInput(data.originalInput);
      showToast("BriefReady requirement analysis completed and verified.", "success");
      return true;
    } catch (err) {
      const isAbort = err instanceof Error && err.name === "AbortError";
      setAnalyzeError({
        status: isAbort ? 504 : 0,
        code: isAbort ? "REQUEST_TIMEOUT" : "NETWORK_ERROR",
        message: isAbort
          ? "The analysis request timed out. Please retry."
          : "Network error while contacting /api/analyze. Check your connection and try again.",
      });
      return false;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reanalyzeWithAnswers = async (): Promise<boolean> => {
    if (!activeEntry) return false;
    const current = activeEntry.analysis;

    const answeredList: ClientAnswerInput[] = current.clientQuestions
      .filter((q) => (q.answer ?? "").trim().length > 0)
      .map((q) => ({
        id: q.id,
        question: q.question,
        relatedRequirement: q.relatedRequirement,
        answer: (q.answer ?? "").trim(),
        answerType: q.suggestedAnswerType,
      }));

    if (answeredList.length === 0) {
      showToast("Enter at least one client answer before re-analyzing.", "info");
      return false;
    }

    setIsAnalyzing(true);
    setAnalyzeError(null);

    try {
      const response = await postAnalyze(current.originalInput, answeredList);
      const rawText = await response.text();
      let data: Record<string, unknown> | null = null;
      try {
        data = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        data = null;
      }

      if (!response.ok || !data || !isValidAnalysisResponse(data)) {
        const err = extractApiError(data, response.status);
        setAnalyzeError(err);
        showToast(err.message, "error");
        return false;
      }

      // Preserve user's custom questions, recorded answers, and custom deliverables
      const answerMap = new Map(
        current.clientQuestions.map((q) => [q.question.toLowerCase(), q.answer ?? ""])
      );
      const customQuestions = current.clientQuestions.filter((q) => q.isCustom);
      const mergedQuestions: ClientQuestion[] = [
        ...data.clientQuestions.map((q) => ({
          ...q,
          answer: q.answer || answerMap.get(q.question.toLowerCase()) || "",
        })),
        ...customQuestions,
      ];

      const customDeliverables = current.deliverables.filter((d) => d.isCustom);
      const completedNames = new Set(
        current.deliverables.filter((d) => d.completed).map((d) => d.name)
      );
      const mergedDeliverables: DeliverableItem[] = [
        ...data.deliverables.map((d) => ({
          ...d,
          completed: completedNames.has(d.name),
        })),
        ...customDeliverables,
      ];

      const updatedAnalysis: AnalysisResult = {
        ...data,
        id: current.id,
        clientQuestions: mergedQuestions,
        deliverables: mergedDeliverables,
      };

      mutateActiveEntry(() => ({
        analysis: updatedAnalysis,
        editedBrief: structuredClone(updatedAnalysis.finalBrief),
      }));

      showToast(
        `Updated brief with ${answeredList.length} client answer(s). Health Score: ${updatedAnalysis.healthScore.score}/100.`,
        "success"
      );
      return true;
    } catch {
      showToast("Failed to re-analyze brief with client answers.", "error");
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
        const errInfo = extractApiError(data as Record<string, unknown>, response.status);
        return {
          valid: false,
          message: errInfo.message,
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
      return { valid: false, message: "Could not reach /api/validate endpoint." };
    }
  };

  const syncQuestionsToBrief = (
    questions: ClientQuestion[],
    brief: FinalBriefSections
  ): FinalBriefSections => ({
    ...brief,
    clientQuestions: questions.map((q) => {
      const ans = q.answer?.trim() ? ` — Client Answer: ${q.answer.trim()}` : "";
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
      suggestedAnswerType: "text",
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
        const errData = (await response.json().catch(() => null)) as Record<string, unknown> | null;
        const parsedErr = extractApiError(errData, response.status);
        throw new Error(parsedErr.message);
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
        configStatus,
        refreshHealth,
        isAnalyzing,
        isExportingPdf,
        analyzeError,
        clearError,
        toasts,
        showToast,
        dismissToast,
        runAnalysis,
        reanalyzeWithAnswers,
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
