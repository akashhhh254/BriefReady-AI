import type {
  ClientAnswerInput,
  ClientQuestion,
  QuestionPriority,
  RequirementItem,
  SuggestedAnswerType,
} from "../../src/shared/types.ts";
import { jaccardSimilarity, normalizeForMatch, tokenize } from "./textProcessor.ts";

const PRIO_ORDER: Record<QuestionPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

interface QuestionPattern {
  match: RegExp;
  question: string;
  suggestedAnswerType: SuggestedAnswerType;
  answerOptions?: string[];
}

const QUESTION_TEMPLATES: QuestionPattern[] = [
  {
    match: /budget/i,
    question: "What is your target budget range for the initial launch of this project?",
    suggestedAnswerType: "select",
    answerOptions: [
      "Under $2,500",
      "$2,500 - $7,500",
      "$7,500 - $20,000",
      "$20,000+",
    ],
  },
  {
    match: /timeline|deadline|launch|as soon as possible|asap/i,
    question: "What specific target launch date or delivery timeframe are you aiming for?",
    suggestedAnswerType: "date",
  },
  {
    match: /payment|checkout|gateway/i,
    question: "Which payment methods and gateways (e.g., Stripe, PayPal, cards, digital wallets) must be supported?",
    suggestedAnswerType: "select",
    answerOptions: [
      "Credit/Debit Cards via Stripe",
      "Stripe + PayPal + Apple/Google Pay",
      "Razorpay / UPI + Cards",
      "Offline / Invoice / Cash on Delivery",
    ],
  },
  {
    match: /catalog|sku|product.*volume|product count/i,
    question: "Approximately how many products or items will be listed at launch (and do they have variants like sizes/colors)?",
    suggestedAnswerType: "number",
  },
  {
    match: /shipping|tax|fulfillment/i,
    question: "Which regions will you ship to, and how should shipping rates and taxes be calculated?",
    suggestedAnswerType: "text",
  },
  {
    match: /guest checkout|customer accounts|authentication|login/i,
    question: "Do users need registered accounts and login, or should access/checkout be available to guests?",
    suggestedAnswerType: "select",
    answerOptions: [
      "Both Guest Checkout & Optional User Accounts",
      "Mandatory User Accounts & Login",
      "Public / Guest Only (No Login Required)",
    ],
  },
  {
    match: /platform|ios|android/i,
    question: "Which platforms should be prioritized for version 1 (Responsive Web, iOS, Android, or Cross-Platform)?",
    suggestedAnswerType: "select",
    answerOptions: [
      "Responsive Web Application",
      "iOS & Android (Cross-Platform Mobile)",
      "Web + iOS + Android",
    ],
  },
  {
    match: /design|aesthetic|modern|brand/i,
    question: "Do you have existing brand guidelines or 2-3 reference websites/apps whose visual style you prefer?",
    suggestedAnswerType: "text",
  },
  {
    match: /usability|easy to use|user-friendly/i,
    question: "Are there specific usability workflows, onboarding steps, or accessibility standards (e.g., WCAG AA) required?",
    suggestedAnswerType: "text",
  },
  {
    match: /performance|fast|scalable/i,
    question: "What peak traffic volume or page-load speed expectations should the architecture support?",
    suggestedAnswerType: "select",
    answerOptions: [
      "Standard (< 2.5s load, up to 1,000 daily visitors)",
      "High Traffic (< 1.5s load, 10,000+ daily visitors)",
      "Enterprise Scale / Global CDN",
    ],
  },
  {
    match: /audience|persona/i,
    question: "Who is your primary target audience (age range, customer type B2B/B2C, or region)?",
    suggestedAnswerType: "text",
  },
  {
    match: /role|rbac|permission/i,
    question: "Which distinct user roles (e.g., Admin, Staff, Customer) are needed and what permissions should each have?",
    suggestedAnswerType: "text",
  },
  {
    match: /maintenance|hosting/i,
    question: "Who will manage domain/hosting infrastructure, and do you require ongoing post-launch maintenance?",
    suggestedAnswerType: "select",
    answerOptions: [
      "Client-owned cloud account + ongoing maintenance plan",
      "Client team manages hosting after handoff",
      "Managed hosting & support included",
    ],
  },
];

function buildQuestionFromRequirement(req: RequirementItem): Omit<ClientQuestion, "id"> {
  const combined = `${req.name} ${req.domain ?? ""} ${req.description}`;
  for (const tpl of QUESTION_TEMPLATES) {
    if (tpl.match.test(combined)) {
      return {
        question: tpl.question,
        relatedRequirement: req.name,
        reason: req.reason,
        priority: req.priority === "none" ? "medium" : req.priority,
        suggestedAnswerType: tpl.suggestedAnswerType,
        ...(tpl.answerOptions ? { answerOptions: tpl.answerOptions } : {}),
        answer: "",
      };
    }
  }

  return {
    question: req.recommendedClarification.endsWith("?")
      ? req.recommendedClarification
      : `Could you clarify the specific requirements and acceptance criteria for ${req.name.toLowerCase()}?`,
    relatedRequirement: req.name,
    reason: req.reason,
    priority: req.priority === "none" ? "medium" : req.priority,
    suggestedAnswerType: "text",
    answer: "",
  };
}

export function generateClientQuestions(
  requirements: RequirementItem[],
  conflictQuestions: ClientQuestion[],
  existingAnswers: ClientAnswerInput[] = []
): ClientQuestion[] {
  const questions: ClientQuestion[] = [];
  const answerByTopic = new Map<string, string>();

  for (const ans of existingAnswers) {
    if (ans.answer?.trim()) {
      answerByTopic.set(normalizeForMatch(ans.relatedRequirement), ans.answer.trim());
      answerByTopic.set(normalizeForMatch(ans.question), ans.answer.trim());
    }
  }

  const isDuplicateQuestion = (candidateText: string): boolean => {
    const normCand = normalizeForMatch(candidateText);
    const candTokens = tokenize(candidateText, true);
    for (const existing of questions) {
      if (normalizeForMatch(existing.question) === normCand) return true;
      const exTokens = tokenize(existing.question, true);
      if (jaccardSimilarity(candTokens, exTokens) >= 0.72) return true;
    }
    return false;
  };

  let seq = 1;
  for (const cq of conflictQuestions) {
    if (!isDuplicateQuestion(cq.question)) {
      const savedAns =
        answerByTopic.get(normalizeForMatch(cq.relatedRequirement)) ??
        answerByTopic.get(normalizeForMatch(cq.question)) ??
        "";
      questions.push({
        ...cq,
        id: `q-${seq++}`,
        answer: savedAns,
      });
    }
  }

  const unresolved = requirements
    .filter((r) => r.category !== "confirmed" && !r.id.startsWith("req-conflict-"))
    .sort((a, b) => (b.impactScore ?? 50) - (a.impactScore ?? 50));

  for (const req of unresolved) {
    const built = buildQuestionFromRequirement(req);
    if (isDuplicateQuestion(built.question)) continue;
    const savedAns =
      answerByTopic.get(normalizeForMatch(req.name)) ??
      answerByTopic.get(normalizeForMatch(built.question)) ??
      "";
    questions.push({
      id: `q-${seq++}`,
      ...built,
      answer: savedAns,
    });
  }

  questions.sort((a, b) => PRIO_ORDER[a.priority] - PRIO_ORDER[b.priority]);
  return questions.slice(0, 12);
}
