import type { PriorityLevel, RequirementItem, RiskLevel } from "../../src/shared/types.ts";
import type { ExtractionContext, ProjectTypeKey } from "./requirementExtractor.ts";

interface MissingTemplate {
  topicKey: string;
  name: string;
  domain: string;
  description: string;
  reason: string;
  clarification: string;
  priority: Exclude<PriorityLevel, "none">;
  riskLevel: RiskLevel;
  riskScore: number;
  impactScore: number;
}

const COMMON_MISSING: MissingTemplate[] = [
  {
    topicKey: "budget",
    name: "Project Budget Range",
    domain: "Budget",
    description: "No concrete numeric budget range or investment ceiling was provided.",
    reason: "Budget bounds determine platform choices, custom vs. off-the-shelf tooling, and phase sizing.",
    clarification: "Confirm an approximate budget range (e.g., $2k-$5k, $5k-$15k, $15k+).",
    priority: "high",
    riskLevel: "high",
    riskScore: 85,
    impactScore: 92,
  },
  {
    topicKey: "timeline",
    name: "Target Launch Deadline & Milestones",
    domain: "Timeline & Deadlines",
    description: "No concrete launch date, milestone cadence, or delivery deadline was specified.",
    reason: "Required to plan sprint capacity, external dependencies, and QA buffer.",
    clarification: "Specify desired target launch date and any fixed business deadlines.",
    priority: "high",
    riskLevel: "high",
    riskScore: 82,
    impactScore: 88,
  },
  {
    topicKey: "target-audience",
    name: "Target Audience & Primary User Personas",
    domain: "Target Audience",
    description: "Target customer segment, user roles, or accessibility expectations are omitted.",
    reason: "User demographics and workflows drive UI complexity, onboarding, and copy tone.",
    clarification: "Describe primary user types (e.g., age group, B2B vs. B2C, technical proficiency).",
    priority: "medium",
    riskLevel: "medium",
    riskScore: 55,
    impactScore: 68,
  },
  {
    topicKey: "maintenance-support",
    name: "Post-Launch Maintenance & Hosting Ownership",
    domain: "Maintenance & Support",
    description: "Hosting environment, domain ownership, and post-launch support expectations are not specified.",
    reason: "Clarifying ongoing support prevents ambiguity around deployment handoff and bug-fix SLAs.",
    clarification: "Confirm who manages hosting/domain accounts and whether ongoing maintenance is needed.",
    priority: "low",
    riskLevel: "low",
    riskScore: 32,
    impactScore: 45,
  },
];

const PROJECT_TEMPLATES: Record<ProjectTypeKey, MissingTemplate[]> = {
  ecommerce: [
    {
      topicKey: "payment-integration",
      name: "Payment Methods & Checkout Gateways",
      domain: "Integrations",
      description: "Accepted payment methods (cards, Stripe, PayPal, wallets, COD) are omitted.",
      reason: "Payment gateway selection impacts regional support, transaction fees, PCI scope, and checkout UI.",
      clarification: "Which payment providers and currencies must be supported at launch?",
      priority: "high",
      riskLevel: "high",
      riskScore: 88,
      impactScore: 90,
    },
    {
      topicKey: "catalog-scale",
      name: "Product Catalog Volume & Variants",
      domain: "Technical Constraints",
      description: "Expected number of products/SKUs and variant attributes (sizes, colors) are missing.",
      reason: "Catalog size and variant complexity drive database indexing, search filters, and CMS tooling.",
      clarification: "Estimate initial product count and whether items require size/color/inventory variants.",
      priority: "high",
      riskLevel: "medium",
      riskScore: 72,
      impactScore: 78,
    },
    {
      topicKey: "inventory-orders",
      name: "Shipping, Tax & Order Management Rules",
      domain: "Functional Features",
      description: "Shipping zones, tax calculation rules, returns, and order admin workflows are not defined.",
      reason: "E-commerce checkout cannot be finalized without fulfillment and tax logic.",
      clarification: "Specify shipping regions/carriers, tax handling, and whether an admin order panel is required.",
      priority: "medium",
      riskLevel: "medium",
      riskScore: 68,
      impactScore: 74,
    },
    {
      topicKey: "authentication",
      name: "Customer Accounts vs. Guest Checkout",
      domain: "Security & Auth",
      description: "It is unspecified whether shoppers must create accounts or can check out as guests.",
      reason: "Guest checkout vs. saved order history impacts conversion and authentication scope.",
      clarification: "Should shoppers have guest checkout, registered accounts with order history, or both?",
      priority: "medium",
      riskLevel: "medium",
      riskScore: 54,
      impactScore: 64,
    },
  ],
  portfolio: [
    {
      topicKey: "portfolio-showcase",
      name: "Page Inventory & Portfolio Categories",
      domain: "Functional Features",
      description: "Exact pages (Home, About, Projects, Case Studies, Blog) and project count are missing.",
      reason: "Defines navigation structure and CMS requirements.",
      clarification: "List required top-level pages and how many portfolio projects will be showcased.",
      priority: "high",
      riskLevel: "medium",
      riskScore: 62,
      impactScore: 72,
    },
    {
      topicKey: "deliverables-explicit",
      name: "Copywriting & Visual Asset Readiness",
      domain: "Deliverables",
      description: "Not stated whether logo, brand colors, copy, and project photography are already prepared.",
      reason: "Missing content assets are the #1 cause of portfolio launch delays.",
      clarification: "Will you provide final text, high-resolution imagery, and brand assets before design starts?",
      priority: "medium",
      riskLevel: "medium",
      riskScore: 60,
      impactScore: 66,
    },
    {
      topicKey: "contact-forms",
      name: "Contact & Lead Inquiry Workflow",
      domain: "Functional Features",
      description: "How prospective clients should contact you (form, calendar booking link, direct email) is omitted.",
      reason: "Lead capture directly impacts primary conversion goal of a portfolio site.",
      clarification: "Confirm whether you need a contact inquiry form, spam protection, or scheduling embed.",
      priority: "medium",
      riskLevel: "low",
      riskScore: 40,
      impactScore: 55,
    },
  ],
  "mobile-app": [
    {
      topicKey: "platform-ios-android",
      name: "Target Mobile Platforms (iOS / Android)",
      domain: "Platform",
      description: "Target operating systems (iOS only, Android only, or cross-platform) are omitted.",
      reason: "Determines framework choice, store review timelines, and QA device matrix.",
      clarification: "Confirm whether the app must launch on iOS, Android, or both simultaneously.",
      priority: "high",
      riskLevel: "high",
      riskScore: 86,
      impactScore: 90,
    },
    {
      topicKey: "authentication",
      name: "User Authentication & Onboarding Flow",
      domain: "Security & Auth",
      description: "Sign-in methods (email/password, Google/Apple SSO, OTP) and user roles are missing.",
      reason: "App Store guidelines and backend security depend on clear authentication flows.",
      clarification: "Specify required login methods and user account capabilities.",
      priority: "high",
      riskLevel: "medium",
      riskScore: 70,
      impactScore: 76,
    },
    {
      topicKey: "notifications",
      name: "Push Notifications & Offline Behavior",
      domain: "Functional Features",
      description: "Requirements for push alerts, real-time sync, or offline usage are not stated.",
      reason: "Offline caching and push infrastructure significantly affect mobile architecture.",
      clarification: "Does the app require push notifications or offline access when connectivity is unavailable?",
      priority: "medium",
      riskLevel: "medium",
      riskScore: 58,
      impactScore: 65,
    },
  ],
  "management-system": [
    {
      topicKey: "rbac-roles",
      name: "User Roles & Access Permissions",
      domain: "Security & Auth",
      description: "Specific staff/admin/viewer roles and permission boundaries are missing.",
      reason: "Management systems require strict role separation to protect operational data.",
      clarification: "List every user role and what data each role can view, edit, or approve.",
      priority: "high",
      riskLevel: "high",
      riskScore: 86,
      impactScore: 90,
    },
    {
      topicKey: "analytics-reporting",
      name: "Data Entities, Workflows & Reporting Exports",
      domain: "Functional Features",
      description: "Core records, approval statuses, and CSV/PDF export needs are unspecified.",
      reason: "Defines database schema and administrative dashboard screens.",
      clarification: "Outline the main records tracked in the system and any required reports or exports.",
      priority: "high",
      riskLevel: "medium",
      riskScore: 76,
      impactScore: 82,
    },
    {
      topicKey: "integrations-third-party",
      name: "Legacy Data Migration & Integrations",
      domain: "Integrations",
      description: "Not specified whether existing spreadsheets/databases must be imported or synced.",
      reason: "Data migration and ERP/CRM sync often introduce hidden engineering effort.",
      clarification: "Do you have existing CSV/database records to import or external tools to integrate?",
      priority: "medium",
      riskLevel: "medium",
      riskScore: 64,
      impactScore: 70,
    },
  ],
  "ai-project": [
    {
      topicKey: "integrations-third-party",
      name: "Data Sources, Privacy & Accuracy Criteria",
      domain: "Technical Constraints",
      description: "Input data formats, grounding documents, privacy constraints, and accuracy benchmarks are omitted.",
      reason: "Automation and intelligence features require strict input/output definitions and validation rules.",
      clarification: "Define the exact inputs, expected structured outputs, and data privacy boundaries.",
      priority: "high",
      riskLevel: "high",
      riskScore: 85,
      impactScore: 88,
    },
    {
      topicKey: "rbac-roles",
      name: "User Access Control & Usage Quotas",
      domain: "Security & Auth",
      description: "Authentication, role permissions, and rate/usage limits are unspecified.",
      reason: "Prevents unauthorized usage and protects sensitive project inputs.",
      clarification: "Confirm who can access the system and whether audit logs or role limits are needed.",
      priority: "medium",
      riskLevel: "medium",
      riskScore: 68,
      impactScore: 74,
    },
  ],
  "saas-web": [
    {
      topicKey: "rbac-roles",
      name: "Core Workflows, User Roles & Permissions",
      domain: "Functional Features",
      description: "Exact primary user journeys, role permissions, and billing/subscription rules are omitted.",
      reason: "SaaS architecture depends on tenancy model, billing tiers, and role access.",
      clarification: "List the core workflows users perform and whether team workspaces or paid tiers are needed.",
      priority: "high",
      riskLevel: "high",
      riskScore: 86,
      impactScore: 90,
    },
    {
      topicKey: "authentication",
      name: "Authentication & Security Requirements",
      domain: "Security & Auth",
      description: "Sign-in methods, password/SSO policy, and data compliance requirements are not stated.",
      reason: "Multi-user web platforms require defined auth and privacy boundaries before build.",
      clarification: "Specify required login methods (email, Google/Microsoft SSO) and compliance needs.",
      priority: "medium",
      riskLevel: "medium",
      riskScore: 68,
      impactScore: 75,
    },
  ],
  "general-web": [
    {
      topicKey: "product-catalog",
      name: "Core Functional Features & User Workflows",
      domain: "Functional Features",
      description: "Specific functional capabilities, screens, and user actions were not detailed in the request.",
      reason: "Without concrete functional scope, engineering effort and architecture cannot be reliably estimated.",
      clarification: "List the essential features, pages, and actions users must perform in version 1.",
      priority: "high",
      riskLevel: "high",
      riskScore: 88,
      impactScore: 92,
    },
    {
      topicKey: "platform-web",
      name: "Target Platform & Device Support",
      domain: "Platform",
      description: "Target deployment platform (web browser, iOS, Android, desktop) is unclear or omitted.",
      reason: "Platform selection dictates technology stack, UI framework, and testing scope.",
      clarification: "Confirm whether this should be a web application, mobile app (iOS/Android), or both.",
      priority: "high",
      riskLevel: "high",
      riskScore: 82,
      impactScore: 85,
    },
    {
      topicKey: "authentication",
      name: "User Accounts & Access Control",
      domain: "Security & Auth",
      description: "Whether users need login accounts, admin dashboards, or public access is unspecified.",
      reason: "Authentication and role management significantly affect backend schema and timeline.",
      clarification: "Confirm if users/admins need login accounts or if the experience is completely public.",
      priority: "medium",
      riskLevel: "medium",
      riskScore: 62,
      impactScore: 70,
    },
  ],
};

export function detectMissingRequirements(
  ctx: ExtractionContext,
  unclearItems: RequirementItem[]
): RequirementItem[] {
  const missingItems: RequirementItem[] = [];
  const seenTopics = new Set<string>(ctx.coveredTopics);

  // If an item was already flagged under Unclear (e.g., vague timeline/budget), do not duplicate it in Missing
  const unclearDomains = new Set(
    unclearItems.map((u) => (u.domain || "").toLowerCase())
  );
  if (unclearDomains.has("timeline & deadlines")) seenTopics.add("timeline");
  if (unclearDomains.has("budget")) seenTopics.add("budget");

  // Also avoid flagging general functional features missing if confirmed already has >=2 functional features
  const confirmedFunctionalCount = ctx.confirmedItems.filter(
    (c) => c.domain === "Functional Features"
  ).length;
  if (confirmedFunctionalCount >= 2) {
    seenTopics.add("product-catalog");
  }
  if (ctx.coveredTopics.has("platform-web") || ctx.coveredTopics.has("platform-ios-android") || ctx.coveredTopics.has("platform-clarified")) {
    seenTopics.add("platform-web");
  }

  const templateList = [
    ...(PROJECT_TEMPLATES[ctx.projectType] ?? PROJECT_TEMPLATES["general-web"]),
    ...COMMON_MISSING,
  ];

  let seq = 1;
  for (const tpl of templateList) {
    if (seenTopics.has(tpl.topicKey)) continue;
    seenTopics.add(tpl.topicKey);

    missingItems.push({
      id: `req-miss-${seq++}`,
      name: tpl.name,
      domain: tpl.domain,
      category: "missing",
      description: tpl.description,
      evidence: null,
      confidence: "high",
      priority: tpl.priority,
      riskLevel: tpl.riskLevel,
      riskScore: tpl.riskScore,
      impactScore: tpl.impactScore,
      reason: tpl.reason,
      recommendedClarification: tpl.clarification,
      evidenceVerified: false,
      source: "original-request",
    });
  }

  return missingItems;
}
