import type {
  ClientAnswerInput,
  ConfidenceLevel,
  RequirementItem,
} from "../../src/shared/types.ts";
import {
  hasPhraseOrSemanticMatch,
  normalizeForMatch,
  segmentSentences,
  splitClauses,
} from "./textProcessor.ts";

export type ProjectTypeKey =
  | "ecommerce"
  | "portfolio"
  | "mobile-app"
  | "management-system"
  | "ai-project"
  | "saas-web"
  | "general-web";

export interface ExtractionContext {
  projectType: ProjectTypeKey;
  projectTypeLabel: string;
  businessDomain: string | null;
  confirmedItems: RequirementItem[];
  sentences: string[];
  coveredTopics: Set<string>;
}

interface FeatureRule {
  topicKey: string;
  name: string;
  domain: string;
  description: string;
  patterns: RegExp[];
  phrases?: string[];
  confidence?: ConfidenceLevel;
}

const FEATURE_RULES: FeatureRule[] = [
  {
    topicKey: "domain-clothing",
    name: "Clothing & Apparel Business Domain",
    domain: "Business Domain",
    description: "Tailored storefront and catalog experience for a clothing and apparel retail business.",
    patterns: [/\b(clothing|apparel|fashion|garment|wardrobe|boutique|menswear|womenswear|streetwear)\b/i],
    confidence: "high",
  },
  {
    topicKey: "domain-food-restaurant",
    name: "Food & Hospitality Domain",
    domain: "Business Domain",
    description: "Menu, ordering, or reservation workflows tailored for food service or hospitality.",
    patterns: [/\b(restaurant|cafe|bakery|food delivery|catering|menu ordering|hospitality)\b/i],
    confidence: "high",
  },
  {
    topicKey: "domain-healthcare",
    name: "Healthcare & Medical Domain",
    domain: "Business Domain",
    description: "Patient, clinic, or wellness workflows requiring strict data privacy considerations.",
    patterns: [/\b(healthcare|clinic|medical|patient|telehealth|hospital|doctor|pharmacy|hipaa)\b/i],
    confidence: "high",
  },
  {
    topicKey: "domain-education",
    name: "Education & E-Learning Domain",
    domain: "Business Domain",
    description: "Course, student, or learning management workflows for educational delivery.",
    patterns: [/\b(education|e-learning|lms|course|student|tutoring|school|university|training portal)\b/i],
    confidence: "high",
  },
  {
    topicKey: "domain-logistics",
    name: "Logistics & Supply Chain Domain",
    domain: "Business Domain",
    description: "Shipment tracking, fleet, or warehouse management capabilities.",
    patterns: [/\b(logistics|shipping|freight|fleet|warehouse|supply chain|delivery tracking)\b/i],
    confidence: "high",
  },
  {
    topicKey: "domain-fintech",
    name: "Finance & Accounting Domain",
    domain: "Business Domain",
    description: "Financial tracking, invoicing, or compliance-focused accounting features.",
    patterns: [/\b(fintech|banking|accounting|invoicing|expense tracking|bookkeeping|payroll)\b/i],
    confidence: "high",
  },
  {
    topicKey: "domain-realestate",
    name: "Real Estate & Property Domain",
    domain: "Business Domain",
    description: "Property listings, search filters, and agent or tenant workflows.",
    patterns: [/\b(real estate|property listing|rentals|apartments|brokerage|realtor)\b/i],
    confidence: "high",
  },
  {
    topicKey: "platform-web",
    name: "Web Application Platform",
    domain: "Platform",
    description: "Browser-accessible web application supporting desktop and standard web browsers.",
    patterns: [/\b(website|web app|web application|web portal|web-based|browser)\b/i],
    confidence: "high",
  },
  {
    topicKey: "platform-ios-android",
    name: "Mobile Platform Targets (iOS / Android)",
    domain: "Platform",
    description: "Native or cross-platform mobile application targeting specified mobile OS environments.",
    patterns: [/\b(ios|android|iphone|ipad|react native|flutter|mobile app|mobile application)\b/i],
    confidence: "high",
  },
  {
    topicKey: "responsive-layout",
    name: "Responsive Multi-Device Support",
    domain: "Design & UX",
    description: "Layout adapts cleanly across mobile, tablet, and desktop viewports.",
    patterns: [/\b(responsive|mobile-friendly|mobile friendly|desktop and mobile|cross-device)\b/i],
    confidence: "medium",
  },
  {
    topicKey: "product-catalog",
    name: "Product Catalog & Detail Pages",
    domain: "Functional Features",
    description: "Structured catalog displaying products, descriptions, imagery, and individual product views.",
    patterns: [/\b(product catalog|catalog|product page|separate page for every product|product pages|product listings|sku)\b/i],
    phrases: ["product catalog", "product pages"],
    confidence: "high",
  },
  {
    topicKey: "cart-checkout",
    name: "Shopping Cart & Checkout Flow",
    domain: "Functional Features",
    description: "Customer cart management and multi-step or express checkout workflow.",
    patterns: [/\b(shopping cart|cart|checkout|add to cart|bag|order placement)\b/i],
    confidence: "high",
  },
  {
    topicKey: "payment-integration",
    name: "Payment Processing Integration",
    domain: "Integrations",
    description: "Online payment acceptance and transaction processing integration.",
    patterns: [/\b(stripe|paypal|razorpay|square|apple pay|google pay|credit card|debit card|upi|payment gateway|payment processing|accept payments)\b/i],
    confidence: "high",
  },
  {
    topicKey: "authentication",
    name: "User Authentication & Accounts",
    domain: "Security & Auth",
    description: "User sign-up, login, password recovery, or account session management.",
    patterns: [/\b(login|sign up|signup|register|registration|authentication|auth|user account|user accounts|oauth|sso|2fa|mfa)\b/i],
    confidence: "high",
  },
  {
    topicKey: "rbac-roles",
    name: "Role-Based Access Control & Permissions",
    domain: "Security & Auth",
    description: "Distinct permission levels and access boundaries for specified user roles.",
    patterns: [/\b(role-based|rbac|user roles|admin role|permissions|approved users|access control|staff accounts|moderator)\b/i],
    confidence: "high",
  },
  {
    topicKey: "admin-dashboard",
    name: "Admin Dashboard & Management Console",
    domain: "Functional Features",
    description: "Administrative backend panel for managing records, users, content, or operations.",
    patterns: [/\b(admin panel|admin dashboard|admin portal|backoffice|back office|management dashboard|cms|content management)\b/i],
    confidence: "high",
  },
  {
    topicKey: "inventory-orders",
    name: "Inventory & Order Status Tracking",
    domain: "Functional Features",
    description: "Stock level tracking and lifecycle order status updates.",
    patterns: [/\b(inventory|stock management|order tracking|order status|order statuses|fulfillment)\b/i],
    confidence: "high",
  },
  {
    topicKey: "search-filtering",
    name: "Search & Category Filtering",
    domain: "Functional Features",
    description: "Keyword search and attribute filtering across listings or records.",
    patterns: [/\b(search bar|search functionality|filtering|filters|faceted search|sort by|categories)\b/i],
    confidence: "high",
  },
  {
    topicKey: "notifications",
    name: "Email / Push Notifications",
    domain: "Functional Features",
    description: "Automated alerts or transactional notifications sent to users.",
    patterns: [/\b(email notifications|push notifications|sms alerts|alerts|notifications|webhook)\b/i],
    confidence: "high",
  },
  {
    topicKey: "analytics-reporting",
    name: "Analytics & Reporting Exports",
    domain: "Functional Features",
    description: "Operational metrics visualization and downloadable reports.",
    patterns: [/\b(analytics|reporting|reports|csv export|pdf export|export data|metrics dashboard|kpi)\b/i],
    confidence: "high",
  },
  {
    topicKey: "booking-scheduling",
    name: "Booking & Appointment Scheduling",
    domain: "Functional Features",
    description: "Calendar availability, slot selection, and reservation confirmation.",
    patterns: [/\b(booking|appointment|scheduling|calendar sync|reservations|time slots)\b/i],
    confidence: "high",
  },
  {
    topicKey: "contact-forms",
    name: "Contact & Lead Capture Form",
    domain: "Functional Features",
    description: "Structured inquiry or contact submission form for prospective clients.",
    patterns: [/\b(contact form|inquiry form|lead capture|newsletter signup|submission form)\b/i],
    confidence: "high",
  },
  {
    topicKey: "portfolio-showcase",
    name: "Portfolio Gallery & Case Studies",
    domain: "Functional Features",
    description: "Curated showcase of completed work, visuals, and project case studies.",
    patterns: [/\b(portfolio gallery|case studies|project showcase|work samples|testimonials)\b/i],
    confidence: "high",
  },
  {
    topicKey: "integrations-third-party",
    name: "Third-Party API & Service Integrations",
    domain: "Integrations",
    description: "External system connectivity via REST/GraphQL APIs or specified SaaS tools.",
    patterns: [/\b(api integration|third-party|salesforce|hubspot|shopify|wordpress|zapier|twilio|sendgrid|google maps|crm|erp)\b/i],
    confidence: "high",
  },
  {
    topicKey: "tech-stack",
    name: "Specified Technology Stack Constraints",
    domain: "Technical Constraints",
    description: "Client-specified frameworks, databases, or cloud infrastructure choices.",
    patterns: [/\b(react|next\.js|nextjs|vue|angular|node\.js|nodejs|express|python|django|postgresql|mysql|mongodb|firebase|aws|vercel|docker)\b/i],
    confidence: "high",
  },
  {
    topicKey: "security-compliance",
    name: "Security & Regulatory Compliance",
    domain: "Security & Auth",
    description: "Explicitly named data protection, encryption, or compliance standards.",
    patterns: [/\b(gdpr|hipaa|pci-dss|pci|soc 2|soc2|ssl|https|encryption|audit log)\b/i],
    confidence: "high",
  },
  {
    topicKey: "performance-metrics",
    name: "Measurable Performance Targets",
    domain: "Performance",
    description: "Concrete latency, uptime, concurrency, or Core Web Vitals thresholds.",
    patterns: [/\b(\d+\s*(?:ms|seconds|sec|s)\s*(?:load|response)|99\.\d+%\s*uptime|\d+[,\d]*\s*concurrent users|lighthouse\s*\d+)\b/i],
    confidence: "high",
  },
  {
    topicKey: "deliverables-explicit",
    name: "Explicitly Requested Deliverables",
    domain: "Deliverables",
    description: "Specific artifacts or documentation requested for final project handoff.",
    patterns: [/\b(source code|wireframes|figma|documentation|user manual|deployment|training session|test suite|project brief)\b/i],
    confidence: "high",
  },
  {
    topicKey: "maintenance-support",
    name: "Post-Launch Maintenance & Support",
    domain: "Maintenance & Support",
    description: "Ongoing hosting, bug fixes, SLA, or maintenance expectations after launch.",
    patterns: [/\b(maintenance|ongoing support|sla|post-launch|post launch|retainer|monthly updates|support plan)\b/i],
    confidence: "high",
  },
];

function detectProjectType(fullText: string): { key: ProjectTypeKey; label: string; matchedPhrase: string | null } {
  const norm = normalizeForMatch(fullText);

  if (
    /\b(e-commerce|ecommerce|online shop|online store|webshop|marketplace|storefront|(?:clothing|apparel|fashion|retail|shoe|jewelry|book|furniture)\s+store)\b/i.test(norm) ||
    hasPhraseOrSemanticMatch(norm, ["e-commerce website", "online store", "online shop", "sell products online", "clothing store website"])
  ) {
    return { key: "ecommerce", label: "E-Commerce Website / Online Store", matchedPhrase: "e-commerce" };
  }

  if (
    /\b(portfolio|personal website|showcase site|photography site|agency showcase)\b/i.test(norm)
  ) {
    return { key: "portfolio", label: "Portfolio Website", matchedPhrase: "portfolio" };
  }

  if (
    /\b(mobile app|mobile application|ios app|android app|react native|flutter app)\b/i.test(norm)
  ) {
    return { key: "mobile-app", label: "Mobile Application", matchedPhrase: "mobile app" };
  }

  if (
    /\b(management system|inventory system|crm|erp|hr portal|hospital management|school management|booking system|admin system)\b/i.test(norm)
  ) {
    return { key: "management-system", label: "Management System / Internal Portal", matchedPhrase: "management system" };
  }

  if (
    /\b(ai project|machine learning|llm|chatbot|ai assistant|computer vision|recommendation engine|nlp)\b/i.test(norm)
  ) {
    return { key: "ai-project", label: "AI / Automation Software Project", matchedPhrase: "ai system" };
  }

  if (/\b(saas|subscription platform|multi-tenant|web platform|dashboard)\b/i.test(norm)) {
    return { key: "saas-web", label: "SaaS / Web Platform", matchedPhrase: "web platform" };
  }

  if (/\b(website|web app|web application|app|application|portal|site)\b/i.test(norm)) {
    return { key: "general-web", label: "Web / Software Application", matchedPhrase: "app" };
  }

  return { key: "general-web", label: "Software / Digital Project", matchedPhrase: null };
}

function findSentenceForKeywords(sentences: string[], patterns: RegExp[]): string | null {
  for (const s of sentences) {
    if (patterns.some((p) => p.test(s))) {
      return s;
    }
  }
  return null;
}

function isNonConcreteAnswer(answer: string): boolean {
  const norm = normalizeForMatch(answer);
  if (norm.length < 2) return true;
  return /^(tbd|to be decided|not sure|unsure|unknown|don'?t know|maybe|later|asap|as soon as possible|n\/a|none yet|pending)$/i.test(
    norm
  );
}

export function extractRequirements(
  originalInput: string,
  clientAnswers: ClientAnswerInput[] = []
): ExtractionContext {
  const sentences = segmentSentences(originalInput);
  const confirmedItems: RequirementItem[] = [];
  const coveredTopics = new Set<string>();
  let seq = 1;

  const projectTypeInfo = detectProjectType(originalInput);

  // 1. Project Type requirement (confirmed if explicitly named in input)
  const ptSentence = findSentenceForKeywords(sentences, [
    /\b(e-commerce|ecommerce|online shop|online store|portfolio|mobile app|mobile application|ios|android|management system|crm|erp|saas|website|web app|web application|portal|chatbot|marketplace)\b/i,
  ]);
  if (ptSentence) {
    coveredTopics.add("project-type");
    confirmedItems.push({
      id: `req-conf-${seq++}`,
      name: `Project Type: ${projectTypeInfo.label}`,
      domain: "Project Type",
      category: "confirmed",
      description: `Client explicitly requested a ${projectTypeInfo.label.toLowerCase()}.`,
      evidence: ptSentence,
      confidence: "high",
      priority: "none",
      riskLevel: "low",
      riskScore: 10,
      impactScore: 85,
      reason: "Explicitly stated in the client's project request.",
      recommendedClarification: "No clarification needed; project category is verified in source text.",
      evidenceVerified: true,
      source: "original-request",
    });
  }

  // 2. Match multi-requirement rules across sentences & clauses
  for (const rule of FEATURE_RULES) {
    let matchedSentence: string | null = null;
    for (const s of sentences) {
      const clauses = splitClauses(s);
      const hitInSentence =
        rule.patterns.some((p) => p.test(s)) ||
        (rule.phrases ? hasPhraseOrSemanticMatch(s, rule.phrases) : false) ||
        clauses.some((c) => rule.patterns.some((p) => p.test(c)));
      if (hitInSentence) {
        matchedSentence = s;
        break;
      }
    }

    if (matchedSentence && !coveredTopics.has(rule.topicKey)) {
      coveredTopics.add(rule.topicKey);
      confirmedItems.push({
        id: `req-conf-${seq++}`,
        name: rule.name,
        domain: rule.domain,
        category: "confirmed",
        description: rule.description,
        evidence: matchedSentence,
        confidence: rule.confidence ?? "high",
        priority: "none",
        riskLevel: "low",
        riskScore: 12,
        impactScore: 65,
        reason: "Explicitly referenced in the client request.",
        recommendedClarification: "Verified verbatim in source text; confirm detailed acceptance criteria during kickoff.",
        evidenceVerified: true,
        source: "original-request",
      });
    }
  }

  // 3. Concrete Target Audience extraction
  const audienceSentence = findSentenceForKeywords(sentences, [
    /\b(target audience|aged?\s*\d{1,2}\s*[-–to]+\s*\d{1,2}|b2b|b2c|small business owners|enterprise teams|students|patients|shoppers|freelancers|consumers|customers aged)\b/i,
  ]);
  if (audienceSentence) {
    coveredTopics.add("target-audience");
    confirmedItems.push({
      id: `req-conf-${seq++}`,
      name: "Target Audience Specification",
      domain: "Target Audience",
      category: "confirmed",
      description: "Client specified the intended audience or user demographic.",
      evidence: audienceSentence,
      confidence: "high",
      priority: "none",
      riskLevel: "low",
      riskScore: 15,
      impactScore: 60,
      reason: "Target audience details are explicitly stated in the request.",
      recommendedClarification: "Confirm primary user personas and accessibility needs if applicable.",
      evidenceVerified: true,
      source: "original-request",
    });
  }

  // 4. Concrete Budget extraction (numbers / currency)
  const budgetSentence = findSentenceForKeywords(sentences, [
    /(?:[$€£₹]\s?\d[\d,]*(?:\s*[kKmM])?|\b\d[\d,]*(?:\s*[kKmM])?\s*(?:usd|eur|gbp|inr|dollars)\b|\bbudget\s*(?:is|of|around|under|up to|:)?\s*[$€£₹]?\s*\d)/i,
  ]);
  if (budgetSentence) {
    coveredTopics.add("budget");
    confirmedItems.push({
      id: `req-conf-${seq++}`,
      name: "Project Budget Constraint",
      domain: "Budget",
      category: "confirmed",
      description: "Client stated a concrete numeric budget range or cap.",
      evidence: budgetSentence,
      confidence: "high",
      priority: "none",
      riskLevel: "low",
      riskScore: 15,
      impactScore: 90,
      reason: "Numeric budget parameter verified verbatim in client request.",
      recommendedClarification: "Confirm whether third-party licensing or hosting fees sit inside or outside this budget.",
      evidenceVerified: true,
      source: "original-request",
    });
  }

  // 5. Concrete Deadline / Timeline extraction (dates / fixed durations)
  const deadlineSentence = findSentenceForKeywords(sentences, [
    /\b(?:within|in|by|before|launch in)\s+\d+\s+(?:days?|weeks?|months?|quarters?)\b/i,
    /\b(?:by|before|launch|deadline)\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|january|february|march|april|june|july|august|september|october|november|december)\b/i,
    /\b(?:q[1-4]\s*20\d{2}|20\d{2}-\d{2}-\d{2})\b/i,
  ]);
  if (deadlineSentence) {
    coveredTopics.add("timeline");
    confirmedItems.push({
      id: `req-conf-${seq++}`,
      name: "Target Launch Timeline",
      domain: "Timeline & Deadlines",
      category: "confirmed",
      description: "Client provided a measurable timeframe or target date.",
      evidence: deadlineSentence,
      confidence: "high",
      priority: "none",
      riskLevel: "low",
      riskScore: 18,
      impactScore: 88,
      reason: "Concrete delivery timeframe explicitly mentioned in request.",
      recommendedClarification: "Break target date into design sign-off, development, and QA UAT milestones.",
      evidenceVerified: true,
      source: "original-request",
    });
  }

  // 6. Concrete Product/User Scale extraction (e.g., "50 products", "1,000 users")
  const scaleSentence = findSentenceForKeywords(sentences, [
    /\b\d[\d,]*\+?\s*(?:products|skus|items|users|customers|pages|screens|employees)\b/i,
  ]);
  if (scaleSentence) {
    coveredTopics.add("catalog-scale");
    confirmedItems.push({
      id: `req-conf-${seq++}`,
      name: "Catalog / User Volume Specification",
      domain: "Technical Constraints",
      category: "confirmed",
      description: "Client quantified initial catalog size, page count, or user volume.",
      evidence: scaleSentence,
      confidence: "high",
      priority: "none",
      riskLevel: "low",
      riskScore: 15,
      impactScore: 70,
      reason: "Quantified scale figures present in client input.",
      recommendedClarification: "Verify expected annual growth beyond launch volume.",
      evidenceVerified: true,
      source: "original-request",
    });
  }

  // 7. Integrate Subsequent Client Answers (distinct from original client statements!)
  for (const ans of clientAnswers) {
    const cleanAnswer = (ans.answer ?? "").trim();
    if (!cleanAnswer || isNonConcreteAnswer(cleanAnswer)) continue;

    const rel = (ans.relatedRequirement || "Clarification").trim();
    const relNorm = normalizeForMatch(`${rel} ${ans.question} ${cleanAnswer}`);
    const labeledEvidence = `Client Answer (${rel}): "${cleanAnswer}"`;

    if (/\b(budget|cost|price|pricing|\$|usd|inr|eur|gbp)\b/i.test(relNorm)) {
      coveredTopics.add("budget");
    }
    if (/\b(timeline|deadline|launch|date|weeks|months|schedule)\b/i.test(relNorm)) {
      coveredTopics.add("timeline");
    }
    if (/\b(payment|stripe|paypal|razorpay|checkout|gateway)\b/i.test(relNorm)) {
      coveredTopics.add("payment-integration");
      coveredTopics.add("cart-checkout");
    }
    if (/\b(product|sku|catalog|inventory)\b/i.test(relNorm)) {
      coveredTopics.add("catalog-scale");
      coveredTopics.add("product-catalog");
    }
    if (/\b(page|single-page|multi-page|navigation|architecture|conflict)\b/i.test(relNorm)) {
      coveredTopics.add("architecture-conflict-resolved");
    }
    if (/\b(public|private|login|auth|role|access|rbac)\b/i.test(relNorm)) {
      coveredTopics.add("access-conflict-resolved");
      coveredTopics.add("authentication");
      coveredTopics.add("rbac-roles");
    }
    if (/\b(design|brand|style|modern|ui|ux|figma|reference)\b/i.test(relNorm)) {
      coveredTopics.add("design-clarified");
    }
    if (/\b(audience|users|demographic|persona)\b/i.test(relNorm)) {
      coveredTopics.add("target-audience");
    }
    if (/\b(platform|ios|android|web|hosting|stack)\b/i.test(relNorm)) {
      coveredTopics.add("platform-clarified");
    }
    if (/\b(security|gdpr|hipaa|compliance)\b/i.test(relNorm)) {
      coveredTopics.add("security-compliance");
    }
    if (/\b(maintenance|support|sla)\b/i.test(relNorm)) {
      coveredTopics.add("maintenance-support");
    }

    confirmedItems.push({
      id: `req-ans-${seq++}`,
      name: `${rel} (Clarified via Client Answer)`,
      domain: rel,
      category: "confirmed",
      description: `Confirmed through follow-up client response: ${cleanAnswer}`,
      evidence: labeledEvidence,
      confidence: "high",
      priority: "none",
      riskLevel: "low",
      riskScore: 10,
      impactScore: 80,
      reason: "Confirmed from subsequent client clarification answer (recorded separately from initial brief).",
      recommendedClarification: "Documented from client answer; ready for final sign-off.",
      evidenceVerified: true,
      source: "client-answer",
    });
  }

  const businessDomainItem = confirmedItems.find((item) => item.domain === "Business Domain");

  return {
    projectType: projectTypeInfo.key,
    projectTypeLabel: projectTypeInfo.label,
    businessDomain: businessDomainItem ? businessDomainItem.name : null,
    confirmedItems,
    sentences,
    coveredTopics,
  };
}
