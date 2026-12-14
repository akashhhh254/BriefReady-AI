import type { RequirementItem, RiskLevel } from "../../src/shared/types.ts";
import type { ExtractionContext } from "./requirementExtractor.ts";
import { splitClauses } from "./textProcessor.ts";

interface AmbiguityRule {
  id: string;
  name: string;
  domain: string;
  pattern: RegExp;
  resolvedTopicKey?: string;
  priority: "high" | "medium" | "low";
  riskLevel: RiskLevel;
  riskScore: number;
  impactScore: number;
  reasonTemplate: (term: string) => string;
  clarification: string;
}

const AMBIGUITY_RULES: AmbiguityRule[] = [
  {
    id: "amb-timeline-vague",
    name: "Timeline Ambiguity (Urgent / Unbounded)",
    domain: "Timeline & Deadlines",
    pattern: /\b(as soon as possible|asap|right away|immediately|urgently|soon|quickly|in no time)\b/i,
    resolvedTopicKey: "timeline",
    priority: "high",
    riskLevel: "high",
    riskScore: 88,
    impactScore: 92,
    reasonTemplate: (term) =>
      `The phrase "${term}" expresses urgency without a concrete calendar launch date or sprint milestone.`,
    clarification:
      "Request an exact target launch date, hard external event deadline, or phased MVP release schedule.",
  },
  {
    id: "amb-scope-generic",
    name: "Vague Core Project Scope",
    domain: "Project Type",
    pattern: /\b(good app|nice website|cool app|something like|make me an app|build something|all features|every feature|and more|etc\.?)\b/i,
    priority: "high",
    riskLevel: "high",
    riskScore: 90,
    impactScore: 95,
    reasonTemplate: (term) =>
      `The expression "${term}" leaves core features, user journeys, and technical boundaries completely undefined.`,
    clarification:
      "Ask the client to list the top 3-5 core workflows users must complete on day one.",
  },
  {
    id: "amb-budget-vague",
    name: "Subjective Budget Expectation",
    domain: "Budget",
    pattern: /\b(affordable|cheap|budget-friendly|low budget|low cost|minimal cost|reasonable price|inexpensive)\b/i,
    resolvedTopicKey: "budget",
    priority: "high",
    riskLevel: "high",
    riskScore: 84,
    impactScore: 90,
    reasonTemplate: (term) =>
      `"${term}" is subjective and does not establish an actionable budget range or ceiling.`,
    clarification:
      "Confirm a numeric budget band (e.g., $2k-$5k, $5k-$15k, $15k+) to align architecture and feature depth.",
  },
  {
    id: "amb-design-subjective",
    name: "Subjective Design & Aesthetic Criteria",
    domain: "Design & UX",
    pattern: /\b(modern|attractive|sleek|beautiful|clean|stunning|professional|eye-catching|minimalist|awesome|great looking)\b/i,
    resolvedTopicKey: "design-clarified",
    priority: "medium",
    riskLevel: "medium",
    riskScore: 58,
    impactScore: 65,
    reasonTemplate: (term) =>
      `Design descriptor "${term}" is subjective without brand guidelines, color palette, or reference websites.`,
    clarification:
      "Request 2-3 reference websites/apps the client likes plus any existing brand kit or Figma files.",
  },
  {
    id: "amb-usability-subjective",
    name: "Unmeasured Usability Expectation",
    domain: "Design & UX",
    pattern: /\b(easy to use|user-friendly|user friendly|intuitive|seamless|smooth|effortless|simple)\b/i,
    resolvedTopicKey: "design-clarified",
    priority: "medium",
    riskLevel: "medium",
    riskScore: 52,
    impactScore: 60,
    reasonTemplate: (term) =>
      `Usability phrase "${term}" needs concrete acceptance criteria (e.g., max checkout steps or accessibility level).`,
    clarification:
      "Define specific UX benchmarks such as guest checkout, WCAG AA accessibility, or onboarding flow steps.",
  },
  {
    id: "amb-performance-vague",
    name: "Unquantified Performance Target",
    domain: "Performance",
    pattern: /\b(fast|high performance|better performance|instant|super fast|lightweight|scalable)\b/i,
    priority: "medium",
    riskLevel: "medium",
    riskScore: 62,
    impactScore: 70,
    reasonTemplate: (term) =>
      `Performance expectation "${term}" lacks measurable thresholds such as target page load time or concurrent users.`,
    clarification:
      "Establish concrete targets (e.g., < 2s Largest Contentful Paint, expected peak traffic/concurrent users).",
  },
  {
    id: "amb-security-vague",
    name: "Unscoped Security & Quality Expectation",
    domain: "Security & Auth",
    pattern: /\b(very secure|secure|high quality|best quality|reliable|robust|enterprise-grade|advanced)\b/i,
    resolvedTopicKey: "security-compliance",
    priority: "medium",
    riskLevel: "medium",
    riskScore: 68,
    impactScore: 78,
    reasonTemplate: (term) =>
      `Term "${term}" is broad and does not specify compliance frameworks, authentication methods, or backup SLAs.`,
    clarification:
      "Clarify required security controls (SSL, MFA, GDPR/PCI compliance, role permissions, automated backups).",
  },
];

export function detectAmbiguities(ctx: ExtractionContext): RequirementItem[] {
  const unclearItems: RequirementItem[] = [];
  const seenRuleIds = new Set<string>();
  let seq = 1;

  for (const sentence of ctx.sentences) {
    const clauses = splitClauses(sentence);
    const targets = clauses.length > 0 ? [sentence, ...clauses] : [sentence];

    for (const rule of AMBIGUITY_RULES) {
      if (seenRuleIds.has(rule.id)) continue;
      if (rule.resolvedTopicKey && ctx.coveredTopics.has(rule.resolvedTopicKey)) {
        continue;
      }

      let matchedTerm: string | null = null;
      for (const piece of targets) {
        const match = piece.match(rule.pattern);
        if (match && match[0]) {
          matchedTerm = match[0];
          break;
        }
      }

      if (matchedTerm) {
        seenRuleIds.add(rule.id);
        unclearItems.push({
          id: `req-amb-${seq++}`,
          name: rule.name,
          domain: rule.domain,
          category: "unclear",
          description: `Vague or subjective wording ("${matchedTerm}") found in client request.`,
          evidence: sentence,
          confidence: "medium",
          priority: rule.priority,
          riskLevel: rule.riskLevel,
          riskScore: rule.riskScore,
          impactScore: rule.impactScore,
          reason: rule.reasonTemplate(matchedTerm),
          recommendedClarification: rule.clarification,
          evidenceVerified: true,
          source: "original-request",
        });
      }
    }
  }

  return unclearItems;
}
