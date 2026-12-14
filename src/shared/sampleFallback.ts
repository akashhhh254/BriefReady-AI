import type { AnalysisResult } from "./types.ts";

export const SAMPLE_CLIENT_INPUT =
  "I need a modern e-commerce website for my clothing business. It should be fast and user-friendly. Complete it as soon as possible.";

export function buildDemoAnalysis(
  originalInput: string,
  customNotice?: string
): AnalysisResult {
  const id = `demo-${Date.now()}`;
  return {
    id,
    projectTitle: "Clothing Business E-Commerce Website",
    summary:
      "The client requests a modern, fast, and user-friendly e-commerce website for a clothing business with an urgent but unspecified timeline. Core commercial, catalog, and technical specifications are not yet defined.",
    originalInput,
    mode: "demo",
    notice:
      customNotice ??
      "Demo Mode: GEMINI_API_KEY is not configured on the server. Displaying validated sample analysis data rather than a live AI model response.",
    analyzedAt: new Date().toISOString(),
    requirements: [
      {
        id: "req-1",
        name: "E-commerce website",
        category: "confirmed",
        description: "Build an online store website capable of selling products online.",
        evidence: "I need a modern e-commerce website for my clothing business.",
        confidence: "high",
        priority: "none",
        riskLevel: "low",
        reason: "Explicitly stated as the core deliverable in the opening sentence.",
        evidenceVerified: true,
      },
      {
        id: "req-2",
        name: "Clothing retail domain",
        category: "confirmed",
        description: "Storefront and product browsing experience tailored for an apparel business.",
        evidence: "for my clothing business.",
        confidence: "high",
        priority: "none",
        riskLevel: "low",
        reason: "Explicitly identifies the business vertical as clothing.",
        evidenceVerified: true,
      },
      {
        id: "req-3",
        name: 'Design style: "modern"',
        category: "unclear",
        description: 'Visual direction described only as "modern" without brand or layout references.',
        evidence: "I need a modern e-commerce website for my clothing business.",
        confidence: "low",
        priority: "medium",
        riskLevel: "medium",
        reason:
          '"Modern" is subjective and could mean minimalist editorial, streetwear lookbook, or high-density catalog.',
        evidenceVerified: true,
      },
      {
        id: "req-4",
        name: 'Performance & usability: "fast and user-friendly"',
        category: "unclear",
        description: "Non-functional expectations for speed and ease of use without measurable targets.",
        evidence: "It should be fast and user-friendly.",
        confidence: "low",
        priority: "medium",
        riskLevel: "medium",
        reason:
          "Lacks measurable benchmarks such as page-load targets, mobile checkout steps, or accessibility compliance.",
        evidenceVerified: true,
      },
      {
        id: "req-5",
        name: 'Timeline: "as soon as possible"',
        category: "unclear",
        description: "Urgent delivery expectation with no concrete deadline or launch milestone.",
        evidence: "Complete it as soon as possible.",
        confidence: "low",
        priority: "high",
        riskLevel: "high",
        reason:
          '"As soon as possible" cannot be used to plan sprint capacity, scope tradeoffs, or launch readiness.',
        evidenceVerified: true,
      },
      {
        id: "req-6",
        name: "Payment methods & checkout rules",
        category: "missing",
        description: "Supported payment gateways, currencies, tax calculation, and checkout flow.",
        evidence: "",
        confidence: "high",
        priority: "high",
        riskLevel: "high",
        reason:
          "Required to architect checkout integrations, PCI compliance scope, and payment provider fees.",
        evidenceVerified: false,
      },
      {
        id: "req-7",
        name: "Product catalog size & variants",
        category: "missing",
        description: "Number of SKUs, clothing categories, size/color matrices, and inventory tracking.",
        evidence: "",
        confidence: "high",
        priority: "high",
        riskLevel: "high",
        reason:
          "Apparel stores require variant matrices (size, color, fit) that directly drive database schema and filtering UX.",
        evidenceVerified: false,
      },
      {
        id: "req-8",
        name: "Project budget range",
        category: "missing",
        description: "Allocated budget for design, development, and third-party storefront/hosting fees.",
        evidence: "",
        confidence: "high",
        priority: "high",
        riskLevel: "high",
        reason:
          "Determines whether to propose a custom build, headless storefront, or managed e-commerce platform.",
        evidenceVerified: false,
      },
      {
        id: "req-9",
        name: "Shipping, returns & fulfillment rules",
        category: "missing",
        description: "Delivery zones, shipping carriers, rate calculation, and return policy workflow.",
        evidence: "",
        confidence: "medium",
        priority: "medium",
        riskLevel: "medium",
        reason:
          "Clothing e-commerce has high return rates and regional shipping logic that impact post-purchase flows.",
        evidenceVerified: false,
      },
    ],
    healthScore: {
      score: 32,
      interpretation:
        "Early Concept — High Ambiguity. The core intent is clear, but critical commercial, technical, and timeline parameters are missing before accurate quoting or engineering can begin.",
      dimensions: [
        {
          label: "Requirement Completeness",
          score: 28,
          status: "gap",
          note: "Only 2 of 9 identified requirements are explicitly confirmed.",
        },
        {
          label: "Scope Clarity",
          score: 38,
          status: "gap",
          note: "Storefront vertical is stated, but catalog size and feature boundaries are undefined.",
        },
        {
          label: "Deadline Clarity",
          score: 15,
          status: "gap",
          note: '"As soon as possible" provides no actionable target date.',
        },
        {
          label: "Budget Clarity",
          score: 0,
          status: "gap",
          note: "No budget range or platform tier constraint provided.",
        },
        {
          label: "Deliverable Clarity",
          score: 50,
          status: "moderate",
          note: "Website deliverable is clear; admin, CMS, and checkout specifics are missing.",
        },
        {
          label: "Technical Specification",
          score: 20,
          status: "gap",
          note: "No payment gateways, shipping APIs, or hosting preferences specified.",
        },
      ],
      areasForImprovement: [
        'Replace "as soon as possible" with a firm target launch date and phased MVP milestones.',
        "Define an approved budget bracket to align platform and custom-build choices.",
        "Specify initial SKU count, apparel categories, and required payment gateways.",
        'Provide 2–3 visual design references to anchor what "modern" means to the client.',
      ],
      disclaimer:
        "Indicative AI readiness assessment derived from the completeness and specificity of the provided text—not a guarantee of project success.",
    },
    risks: [
      {
        id: "risk-1",
        title: "Unbounded Launch Timeline",
        explanation:
          'The client requested completion "as soon as possible" without specifying a target date or launch event.',
        impact: "High risk of mismatched delivery expectations, rushed QA, and scope friction.",
        priority: "high",
        suggestedResolution:
          "Confirm a concrete launch window and propose a Phase 1 MVP launch vs. Phase 2 enhancements.",
      },
      {
        id: "risk-2",
        title: "Missing Budget & Platform Constraints",
        explanation:
          "No budget ceiling or preferred e-commerce stack was mentioned in the request.",
        impact:
          "Estimating custom engineering when the client expects a low-cost template wastes proposal effort.",
        priority: "high",
        suggestedResolution:
          "Request a target budget range before recommending custom vs. managed storefront architecture.",
      },
      {
        id: "risk-3",
        title: "Undefined Payment, Tax & Shipping Scope",
        explanation:
          "Payment providers, supported currencies, tax regions, and fulfillment rules are completely absent.",
        impact: "Blocks accurate backend integration sizing and compliance planning.",
        priority: "high",
        suggestedResolution:
          "Complete a payment and fulfillment checklist with the client prior to signing a fixed-price contract.",
      },
      {
        id: "risk-4",
        title: "Subjective Design & Usability Criteria",
        explanation:
          'Terms like "modern", "fast", and "user-friendly" carry no objective acceptance threshold.',
        impact: "Increases the likelihood of unlimited design revision cycles during review.",
        priority: "medium",
        suggestedResolution:
          "Attach 2–3 reference stores and measurable Core Web Vitals targets to the statement of work.",
      },
    ],
    recommendations: [
      {
        id: "rec-1",
        title: "Lock Target Launch Date & Phase Scope",
        action: "Ask the client for their ideal launch date and any hard seasonal retail deadlines.",
        rationale: "Apparel launches often tie to seasonal collections; phasing prevents launch delays.",
        priority: "high",
      },
      {
        id: "rec-2",
        title: "Establish Budget Bracket Early",
        action: "Confirm whether the budget supports custom development or a managed storefront setup.",
        rationale: "Avoids architectural over-engineering before commercial alignment.",
        priority: "high",
      },
      {
        id: "rec-3",
        title: "Document Apparel Catalog & Payment Needs",
        action: "Collect initial SKU counts, size/color variant rules, and required payment methods.",
        rationale: "Catalog structure and checkout gateways are the primary effort drivers in e-commerce.",
        priority: "high",
      },
      {
        id: "rec-4",
        title: "Capture Visual Design Benchmarks",
        action: "Request 2–3 reference clothing stores and existing brand assets (logo, palette, photos).",
        rationale: 'Translates subjective "modern" feedback into concrete UI specifications.',
        priority: "medium",
      },
    ],
    complexity: {
      level: "Intermediate",
      summary:
        "Standard e-commerce storefront complexity driven by apparel variant handling, checkout security, and responsive performance—provided custom ERP/OMS integrations are not required.",
      factors: [
        "Apparel catalogs require multi-dimensional variants (size, color, stock per SKU).",
        "Secure cart, checkout, payment gateway webhooks, and tax/shipping calculations.",
        "Mobile-first product discovery, filtering, and fast image delivery.",
      ],
    },
    clientQuestions: [
      {
        id: "q-1",
        question: "What is your target launch date and budget range for this project?",
        relatedRequirement: "Timeline & Project budget",
        reason:
          '"As soon as possible" and missing budget constraints prevent choosing between a custom build or rapid platform setup.',
        priority: "high",
        answer: "",
      },
      {
        id: "q-2",
        question: "Which payment methods, currencies, and checkout options do you need to support?",
        relatedRequirement: "Payment methods & checkout rules",
        reason:
          "Payment gateway selection (e.g., Stripe, PayPal, Apple Pay, regional methods) drives backend integration scope.",
        priority: "high",
        answer: "",
      },
      {
        id: "q-3",
        question:
          "How many products and clothing categories will you list at launch, and what size/color variants are needed?",
        relatedRequirement: "Product catalog size & variants",
        reason:
          "Catalog size and variant complexity determine product schema, filtering UX, and content migration effort.",
        priority: "high",
        answer: "",
      },
      {
        id: "q-4",
        question:
          "Can you share 2–3 clothing or retail websites whose visual design and user experience you like?",
        relatedRequirement: 'Design style: "modern"',
        reason:
          'Concrete visual references align expectations on "modern" and "user-friendly" before design starts.',
        priority: "medium",
        answer: "",
      },
      {
        id: "q-5",
        question:
          "Which regions will you ship to, and how should shipping rates and apparel returns be handled?",
        relatedRequirement: "Shipping, returns & fulfillment rules",
        reason:
          "Fulfillment rules determine carrier API integrations, tax setup, and customer account features.",
        priority: "low",
        answer: "",
      },
    ],
    deliverables: [
      {
        id: "del-1",
        name: "Discovery & requirement sign-off brief",
        description: "Confirmed timeline, budget, catalog count, and visual direction approved by the client.",
        completed: false,
      },
      {
        id: "del-2",
        name: "Responsive e-commerce storefront",
        description: "Mobile-first clothing storefront with homepage, category browsing, and product detail pages.",
        completed: false,
      },
      {
        id: "del-3",
        name: "Apparel catalog & variant system",
        description: "Product data model supporting clothing categories, sizes, colors, and stock status.",
        completed: false,
      },
      {
        id: "del-4",
        name: "Shopping cart & payment checkout flow",
        description: "Cart drawer/page and secure checkout once payment providers and shipping rules are confirmed.",
        completed: false,
      },
      {
        id: "del-5",
        name: "Performance & usability baseline",
        description: "Fast page loads, clean navigation, and accessible checkout aligned with agreed benchmarks.",
        completed: false,
      },
    ],
    finalBrief: {
      projectTitle: "Clothing Business E-Commerce Website",
      executiveSummary:
        "The client requires an e-commerce website for a clothing business. While the core business domain and storefront need are confirmed, timeline, budget, catalog structure, and payment specifications require discovery sign-off before execution.",
      overview:
        'The client is requesting a new e-commerce website for a clothing business described as modern, fast, and user-friendly, with an urgent "as soon as possible" timeline.',
      objectives: [
        "Launch a reliable online storefront tailored to the client's clothing catalog.",
        "Establish concrete timeline, budget, payment, and shipping rules before development starts.",
        "Deliver an intuitive, high-speed shopping experience across desktop and mobile devices.",
      ],
      confirmedRequirements: [
        'E-commerce website for selling products online (Evidence: "I need a modern e-commerce website for my clothing business.")',
        'Clothing retail business vertical (Evidence: "for my clothing business.")',
      ],
      unclearRequirements: [
        'Design style described as "modern" — requires brand assets and visual reference sites.',
        'Performance and usability described as "fast and user-friendly" — requires measurable benchmarks.',
        'Timeline stated as "as soon as possible" — requires a firm target launch date.',
      ],
      missingRequirements: [
        "Supported payment methods, currencies, and tax handling.",
        "Initial SKU count, clothing categories, and size/color variant requirements.",
        "Approved project budget range.",
        "Shipping zones, carrier integrations, and return policy workflows.",
      ],
      functionalRequirements: [
        "Online storefront for browsing and purchasing clothing items (Confirmed).",
        "[Proposed] Category/size/color filtering and variant selection pending catalog confirmation.",
        "[Proposed] Shopping cart and integrated checkout pending payment gateway confirmation.",
      ],
      nonFunctionalRequirements: [
        'Responsive web performance and usability (Client requested "fast and user-friendly" — measurable targets pending).',
        "[Proposed] WCAG AA accessibility and mobile-first checkout optimization.",
      ],
      expectedDeliverables: [
        "Discovery & requirement sign-off brief",
        "Responsive e-commerce storefront",
        "Apparel catalog & variant system",
        "Shopping cart & payment checkout flow",
        "Performance & usability baseline",
      ],
      technicalConsiderations: [
        "[Fact] Application must operate as a web-based e-commerce storefront for clothing retail.",
        "[Suggestion] Select platform vs. custom stack only after budget and SKU scale are confirmed.",
        "[Suggestion] Plan image optimization CDN and variant-aware inventory schema for apparel.",
      ],
      clientQuestions: [
        "[HIGH] What is your target launch date and budget range for this project?",
        "[HIGH] Which payment methods, currencies, and checkout options do you need to support?",
        "[HIGH] How many products and clothing categories will you list at launch, and what size/color variants are needed?",
        "[MEDIUM] Can you share 2–3 clothing or retail websites whose visual design and user experience you like?",
        "[LOW] Which regions will you ship to, and how should shipping rates and apparel returns be handled?",
      ],
      riskAssessment: [
        "[HIGH] Unbounded Launch Timeline — Confirm firm launch date and phased MVP milestones.",
        "[HIGH] Missing Budget & Platform Constraints — Align commercial budget before architecture selection.",
        "[HIGH] Undefined Payment, Tax & Shipping Scope — Lock payment providers and fulfillment rules prior to fixed quoting.",
      ],
      aiRecommendations: [
        "Lock target launch date and phase scope into Phase 1 MVP vs. Phase 2.",
        "Establish budget bracket early before recommending custom vs. managed storefront.",
        "Document apparel catalog size, variants, and payment providers in discovery.",
      ],
      nextSteps: [
        "Send the prioritized clarification questions to the client.",
        "Review responses and update confirmed requirements and deliverables.",
        "Finalize scope estimate, milestone schedule, and statement of work.",
      ],
    },
    validationReport: {
      valid: true,
      verifiedEvidenceCount: 5,
      downgradedCount: 0,
      warnings: [],
      errors: [],
    },
  };
}

export function buildClientFallbackSample(originalInput: string): AnalysisResult {
  const trimmed = originalInput.trim();
  const matchesSample =
    trimmed.toLowerCase().replace(/\s+/g, " ") ===
    SAMPLE_CLIENT_INPUT.toLowerCase().replace(/\s+/g, " ");

  return buildDemoAnalysis(
    matchesSample ? trimmed : SAMPLE_CLIENT_INPUT,
    "Sample Demo Mode: Displaying the built-in sample project analysis because the backend /api/analyze endpoint was not active in this environment."
  );
}
