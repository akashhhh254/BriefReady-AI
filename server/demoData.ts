import type { AnalysisResult } from "../src/shared/types.ts";

export const SAMPLE_CLIENT_INPUT =
  "I need a modern e-commerce website for my clothing business. It should be fast and user-friendly. Complete it as soon as possible.";

export function buildDemoAnalysis(originalInput: string): AnalysisResult {
  return {
    projectTitle: "Clothing Business E-Commerce Website",
    summary:
      "The client requests a modern, fast, and user-friendly e-commerce website for a clothing business with an urgent but unspecified timeline. Core commercial, catalog, and technical specifications are not yet defined.",
    originalInput,
    mode: "demo",
    notice:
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
        reason: "Explicitly stated as the core deliverable in the opening sentence.",
        evidenceVerified: true,
      },
      {
        id: "req-2",
        name: "Clothing retail domain",
        category: "confirmed",
        description: "Storefront and product experience tailored for an apparel/clothing business.",
        evidence: "for my clothing business.",
        confidence: "high",
        priority: "none",
        reason: "Explicitly identifies the industry vertical as clothing.",
        evidenceVerified: true,
      },
      {
        id: "req-3",
        name: "Design style: \"modern\"",
        category: "unclear",
        description: "Visual direction described only as \"modern\" without brand or layout references.",
        evidence: "I need a modern e-commerce website for my clothing business.",
        confidence: "low",
        priority: "medium",
        reason:
          "\"Modern\" is subjective and could mean minimalist editorial, streetwear lookbook, or high-density marketplace.",
        evidenceVerified: true,
      },
      {
        id: "req-4",
        name: "Performance and usability: \"fast and user-friendly\"",
        category: "unclear",
        description: "Non-functional expectations for speed and ease of use without measurable targets.",
        evidence: "It should be fast and user-friendly.",
        confidence: "low",
        priority: "medium",
        reason:
          "Lacks measurable benchmarks (e.g., Core Web Vitals targets, mobile checkout steps, or accessibility standard).",
        evidenceVerified: true,
      },
      {
        id: "req-5",
        name: "Timeline: \"as soon as possible\"",
        category: "unclear",
        description: "Urgent delivery expectation with no concrete deadline or launch milestone.",
        evidence: "Complete it as soon as possible.",
        confidence: "low",
        priority: "high",
        reason:
          "\"As soon as possible\" cannot be used to plan sprint capacity, scope tradeoffs, or launch readiness.",
        evidenceVerified: true,
      },
      {
        id: "req-6",
        name: "Payment methods and checkout",
        category: "missing",
        description: "Supported payment gateways, currencies, tax rules, and shipping workflows.",
        evidence: "",
        confidence: "high",
        priority: "high",
        reason:
          "Required to architect checkout integrations, compliance scope, and payment provider fees.",
        evidenceVerified: false,
      },
      {
        id: "req-7",
        name: "Product catalog size and categories",
        category: "missing",
        description: "Number of SKUs, clothing categories, size/color variants, and inventory tracking needs.",
        evidence: "",
        confidence: "high",
        priority: "high",
        reason:
          "Apparel stores require variant matrices (size, color, fit) that directly impact database design and filtering.",
        evidenceVerified: false,
      },
      {
        id: "req-8",
        name: "Project budget",
        category: "missing",
        description: "Allocated budget range for design, development, and third-party platform or hosting costs.",
        evidence: "",
        confidence: "high",
        priority: "high",
        reason:
          "Determines whether to recommend a custom build, headless storefront, or managed e-commerce platform.",
        evidenceVerified: false,
      },
      {
        id: "req-9",
        name: "Shipping, returns, and fulfillment rules",
        category: "missing",
        description: "Delivery regions, shipping carriers, rate calculation, and return policy workflow.",
        evidence: "",
        confidence: "medium",
        priority: "medium",
        reason:
          "Clothing e-commerce typically has high return rates and regional shipping constraints that affect checkout logic.",
        evidenceVerified: false,
      },
    ],
    clientQuestions: [
      {
        id: "q-1",
        question: "What is your target launch date and budget range for this project?",
        relatedRequirement: "Timeline & Project budget",
        reason:
          "\"As soon as possible\" and missing budget constraints prevent choosing between a custom build or rapid platform setup.",
        priority: "high",
      },
      {
        id: "q-2",
        question: "Which payment methods, currencies, and checkout options do you need to support?",
        relatedRequirement: "Payment methods and checkout",
        reason:
          "Payment gateway selection (e.g., Stripe, PayPal, Apple Pay, regional methods) drives backend integration scope.",
        priority: "high",
      },
      {
        id: "q-3",
        question: "How many products and clothing categories will you list at launch, and what size/color variants are needed?",
        relatedRequirement: "Product catalog size and categories",
        reason:
          "Catalog size and variant complexity determine product schema, filtering UX, and content migration effort.",
        priority: "high",
      },
      {
        id: "q-4",
        question: "Can you share 2–3 clothing or retail websites whose visual design and user experience you like?",
        relatedRequirement: "Design style: \"modern\"",
        reason:
          "Concrete visual references align expectations on \"modern\" and \"user-friendly\" before design starts.",
        priority: "medium",
      },
      {
        id: "q-5",
        question: "Which regions will you ship to, and how should shipping rates and apparel returns be handled?",
        relatedRequirement: "Shipping, returns, and fulfillment rules",
        reason:
          "Fulfillment rules determine carrier API integrations, tax setup, and customer account features.",
        priority: "low",
      },
    ],
    deliverables: [
      {
        id: "del-1",
        name: "Responsive e-commerce storefront",
        description: "Mobile-first clothing storefront with homepage, category browsing, and product detail pages.",
        completed: false,
      },
      {
        id: "del-2",
        name: "Apparel catalog & variant system",
        description: "Product data model supporting clothing categories, sizes, colors, and stock status.",
        completed: false,
      },
      {
        id: "del-3",
        name: "Shopping cart & payment checkout flow",
        description: "Cart drawer/page and secure checkout once payment providers and shipping rules are confirmed.",
        completed: false,
      },
      {
        id: "del-4",
        name: "Performance & usability baseline",
        description: "Fast page loads, clean navigation, and accessible checkout aligned with agreed benchmarks.",
        completed: false,
      },
      {
        id: "del-5",
        name: "Discovery & requirement sign-off brief",
        description: "Confirmed timeline, budget, catalog count, and visual direction approved by the client.",
        completed: false,
      },
    ],
    finalBrief: {
      overview:
        "The client is requesting a new e-commerce website for a clothing business. While the core goal (an online apparel store) is confirmed, key commercial parameters—including timeline, budget, catalog scope, and payment integrations—remain undefined and require discovery sign-off.",
      objective:
        "Launch a fast, intuitive online clothing storefront once visual direction, catalog structure, payment gateways, and realistic launch milestones are confirmed with the client.",
      confirmedRequirements: [
        "E-commerce website for selling products online (Confirmed from: \"I need a modern e-commerce website for my clothing business.\")",
        "Clothing business vertical requiring apparel-oriented storefront experience (Confirmed from: \"for my clothing business.\")",
      ],
      unclearRequirements: [
        "Design style described as \"modern\" — requires reference websites and brand guidelines.",
        "Performance and usability described as \"fast and user-friendly\" — requires measurable UX/speed criteria.",
        "Delivery timeframe stated as \"as soon as possible\" — requires a concrete launch date and phased milestones.",
      ],
      missingRequirements: [
        "Supported payment methods, currencies, and tax handling.",
        "Total SKU count, product categories, and size/color variant structure.",
        "Approved project budget range.",
        "Shipping zones, carrier integrations, and return workflow.",
      ],
      expectedDeliverables: [
        "Responsive e-commerce storefront",
        "Apparel catalog & variant system",
        "Shopping cart & payment checkout flow",
        "Performance & usability baseline",
        "Discovery & requirement sign-off brief",
      ],
      clientQuestions: [
        "[High] What is your target launch date and budget range for this project?",
        "[High] Which payment methods, currencies, and checkout options do you need to support?",
        "[High] How many products and clothing categories will you list at launch, and what size/color variants are needed?",
        "[Medium] Can you share 2–3 clothing or retail websites whose visual design and user experience you like?",
        "[Low] Which regions will you ship to, and how should shipping rates and apparel returns be handled?",
      ],
      risksAndPriorities: [
        "High Risk: Unbounded timeline (\"as soon as possible\") without budget or scope boundaries risks misaligned expectations.",
        "High Risk: Missing payment and catalog specifications block accurate technical architecture and estimation.",
        "Medium Risk: Subjective aesthetic and usability goals (\"modern\", \"user-friendly\") may cause design revision loops without visual references.",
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
