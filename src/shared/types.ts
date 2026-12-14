export type RequirementCategory = "confirmed" | "unclear" | "missing";

export type ConfidenceLevel = "high" | "medium" | "low";

export type PriorityLevel = "high" | "medium" | "low" | "none";

export type RiskLevel = "high" | "medium" | "low";

export type QuestionPriority = "high" | "medium" | "low";

export type ComplexityLevel = "Basic" | "Intermediate" | "Advanced";

export type RequirementSource = "original-request" | "client-answer";

export type SuggestedAnswerType = "text" | "date" | "number" | "select";

export interface RequirementItem {
  id: string;
  name: string;
  domain?: string;
  category: RequirementCategory;
  description: string;
  evidence: string | null;
  confidence: ConfidenceLevel;
  priority: PriorityLevel;
  riskLevel: RiskLevel;
  riskScore?: number;
  impactScore?: number;
  reason: string;
  recommendedClarification: string;
  evidenceVerified: boolean;
  source?: RequirementSource;
  originalCategory?: RequirementCategory;
}

export interface HealthDimension {
  label: string;
  score: number;
  status: "strong" | "moderate" | "gap";
  note: string;
}

export interface ProjectHealthScore {
  score: number;
  interpretation: string;
  explanation: string;
  dimensions: HealthDimension[];
  areasForImprovement: string[];
  disclaimer: string;
}

export interface RiskItem {
  id: string;
  title: string;
  explanation: string;
  impact: string;
  priority: RiskLevel;
  riskScore?: number;
  impactScore?: number;
  suggestedResolution: string;
}

export interface RecommendationItem {
  id: string;
  title: string;
  action: string;
  rationale: string;
  priority: RiskLevel;
}

export interface ProjectComplexity {
  level: ComplexityLevel;
  summary: string;
  factors: string[];
}

export interface ClientQuestion {
  id: string;
  question: string;
  relatedRequirement: string;
  reason: string;
  priority: QuestionPriority;
  suggestedAnswerType?: SuggestedAnswerType;
  answerOptions?: string[];
  answer?: string;
  isCustom?: boolean;
}

export interface ClientAnswerInput {
  id: string;
  question: string;
  relatedRequirement: string;
  answer: string;
  answerType?: string;
}

export interface DeliverableItem {
  id: string;
  name: string;
  description: string;
  completed: boolean;
  isCustom?: boolean;
}

export interface FinalBriefSections {
  projectTitle: string;
  executiveSummary: string;
  overview: string;
  objective: string;
  objectives: string[];
  confirmedRequirements: string[];
  unclearRequirements: string[];
  missingRequirements: string[];
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  expectedDeliverables: string[];
  technicalConsiderations: string[];
  clientQuestions: string[];
  riskAssessment: string[];
  aiRecommendations: string[];
  nextSteps: string[];
}

export interface ValidationReport {
  valid: boolean;
  verifiedEvidenceCount: number;
  downgradedCount: number;
  warnings: string[];
  errors: string[];
}

export interface LanguageAssessment {
  detectedLanguage: string;
  confidence: number;
  isMostlyEnglish: boolean;
  warnings: string[];
}

export interface AnalysisResult {
  success: boolean;
  id: string;
  projectTitle: string;
  projectType?: string;
  summary: string;
  originalInput: string;
  mode: "briefready-engine";
  notice?: string;
  analyzedAt: string;
  appliedAnswersCount?: number;
  languageInfo?: LanguageAssessment;
  requirements: RequirementItem[];
  healthScore: ProjectHealthScore;
  risks: RiskItem[];
  recommendations: RecommendationItem[];
  complexity: ProjectComplexity;
  clientQuestions: ClientQuestion[];
  deliverables: DeliverableItem[];
  finalBrief: FinalBriefSections;
  validationReport: ValidationReport;
}

export interface HealthResponse {
  success: boolean;
  status: "healthy";
  backend: "online";
  engine: "BriefReady Intelligence Engine";
  externalApiDependency: false;
  version: string;
  message?: string;
  timestamp: string;
}

export interface ConfigStatusResponse {
  success: boolean;
  backend: "online";
  environment: string;
  engine: {
    name: "BriefReady Intelligence Engine";
    mode: "standalone";
    externalApiDependency: false;
    version: string;
    capabilities: string[];
    envVarsRequired: string[];
  };
  limits: {
    minInputLength: number;
    maxInputLength: number;
    requestTimeoutMs: number;
  };
  pdfExport: "enabled";
  timestamp: string;
}

export interface ApiErrorEnvelope {
  success: false;
  error: {
    code: string;
    message: string;
    details?: string[];
  };
}

export interface WorkspacePreferences {
  preparedBy: string;
  organizationName: string;
  includeEvidenceInPdf: boolean;
}
