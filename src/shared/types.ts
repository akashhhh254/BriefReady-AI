export type RequirementCategory = "confirmed" | "unclear" | "missing";

export type ConfidenceLevel = "high" | "medium" | "low";

export type PriorityLevel = "high" | "medium" | "low" | "none";

export type QuestionPriority = "high" | "medium" | "low";

export interface RequirementItem {
  id: string;
  name: string;
  category: RequirementCategory;
  description: string;
  evidence: string;
  confidence: ConfidenceLevel;
  priority: PriorityLevel;
  reason: string;
  evidenceVerified: boolean;
  originalCategory?: RequirementCategory;
}

export interface ClientQuestion {
  id: string;
  question: string;
  relatedRequirement: string;
  reason: string;
  priority: QuestionPriority;
}

export interface DeliverableItem {
  id: string;
  name: string;
  description: string;
  completed: boolean;
  isCustom?: boolean;
}

export interface FinalBriefSections {
  overview: string;
  objective: string;
  confirmedRequirements: string[];
  unclearRequirements: string[];
  missingRequirements: string[];
  expectedDeliverables: string[];
  clientQuestions: string[];
  risksAndPriorities: string[];
}

export interface ValidationReport {
  valid: boolean;
  verifiedEvidenceCount: number;
  downgradedCount: number;
  warnings: string[];
  errors: string[];
}

export interface AnalysisResult {
  projectTitle: string;
  summary: string;
  originalInput: string;
  mode: "live-ai" | "demo";
  notice?: string;
  analyzedAt: string;
  requirements: RequirementItem[];
  clientQuestions: ClientQuestion[];
  deliverables: DeliverableItem[];
  finalBrief: FinalBriefSections;
  validationReport: ValidationReport;
}

export interface HealthResponse {
  status: "ok";
  aiConfigured: boolean;
  mode: "live-ai" | "demo";
  model: string;
  timestamp: string;
}
