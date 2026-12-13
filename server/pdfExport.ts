import PDFDocument from "pdfkit";
import type { AnalysisResult, FinalBriefSections } from "../src/shared/types.ts";

const COLORS = {
  navy: "#0F172A",
  blue: "#1D4ED8",
  blueLight: "#EFF6FF",
  slate900: "#0F172A",
  slate700: "#334155",
  slate500: "#64748B",
  slate200: "#E2E8F0",
  slate100: "#F1F5F9",
  slate50: "#F8FAFC",
  emerald: "#047857",
  emeraldBg: "#ECFDF5",
  amber: "#B45309",
  amberBg: "#FFFBEB",
  rose: "#BE123C",
  roseBg: "#FFF1F2",
  white: "#FFFFFF",
};

const PAGE_MARGIN = 50;
const CONTENT_WIDTH = 595.28 - PAGE_MARGIN * 2; // A4 width = 595.28pt
const PAGE_BOTTOM_LIMIT = 841.89 - 62; // Leave room for footer

function ensureSpace(doc: PDFKit.PDFDocument, neededHeight: number): void {
  if (doc.y + neededHeight > PAGE_BOTTOM_LIMIT) {
    doc.addPage();
    doc.y = 66;
  }
}

function drawSectionHeading(
  doc: PDFKit.PDFDocument,
  kicker: string,
  title: string
): void {
  ensureSpace(doc, 54);
  doc
    .font("Helvetica-Bold")
    .fontSize(8.5)
    .fillColor(COLORS.blue)
    .text(kicker.toUpperCase(), PAGE_MARGIN, doc.y, { width: CONTENT_WIDTH });
  doc
    .font("Helvetica-Bold")
    .fontSize(17)
    .fillColor(COLORS.navy)
    .text(title, PAGE_MARGIN, doc.y + 3, { width: CONTENT_WIDTH });
  const ruleY = doc.y + 6;
  doc
    .moveTo(PAGE_MARGIN, ruleY)
    .lineTo(PAGE_MARGIN + CONTENT_WIDTH, ruleY)
    .lineWidth(1)
    .strokeColor(COLORS.slate200)
    .stroke();
  doc.y = ruleY + 14;
}

function drawSubHeading(doc: PDFKit.PDFDocument, title: string): void {
  ensureSpace(doc, 32);
  doc
    .font("Helvetica-Bold")
    .fontSize(11.5)
    .fillColor(COLORS.navy)
    .text(title, PAGE_MARGIN, doc.y, { width: CONTENT_WIDTH });
  doc.y += 6;
}

function drawBodyParagraph(
  doc: PDFKit.PDFDocument,
  text: string,
  color = COLORS.slate700
): void {
  const clean = text.trim();
  if (!clean) return;
  const h = doc.heightOfString(clean, { width: CONTENT_WIDTH, lineGap: 2 });
  ensureSpace(doc, Math.min(h + 10, 120));
  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor(color)
    .text(clean, PAGE_MARGIN, doc.y, { width: CONTENT_WIDTH, lineGap: 2 });
  doc.y += 8;
}

function drawBulletList(doc: PDFKit.PDFDocument, items: string[]): void {
  if (!items || items.length === 0) {
    drawBodyParagraph(doc, "None recorded.", COLORS.slate500);
    return;
  }
  for (const raw of items) {
    const item = raw.trim();
    if (!item) continue;
    const h = doc.heightOfString(item, { width: CONTENT_WIDTH - 14, lineGap: 2 });
    ensureSpace(doc, Math.min(h + 8, 90));
    const currentY = doc.y;
    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor(COLORS.blue)
      .text("•", PAGE_MARGIN, currentY);
    doc
      .font("Helvetica")
      .fontSize(9.5)
      .fillColor(COLORS.slate700)
      .text(item, PAGE_MARGIN + 14, currentY, {
        width: CONTENT_WIDTH - 14,
        lineGap: 2,
      });
    doc.y += 5;
  }
  doc.y += 4;
}

function drawKeyValueRow(
  doc: PDFKit.PDFDocument,
  cols: Array<{ text: string; width: number; bold?: boolean; color?: string }>,
  bgColor?: string
): void {
  let maxH = 16;
  for (const col of cols) {
    doc.font(col.bold ? "Helvetica-Bold" : "Helvetica").fontSize(8.8);
    const h = doc.heightOfString(col.text || "—", {
      width: col.width - 10,
      lineGap: 1.5,
    });
    if (h + 12 > maxH) maxH = h + 12;
  }

  ensureSpace(doc, maxH + 4);
  const startY = doc.y;

  if (bgColor) {
    doc
      .rect(PAGE_MARGIN, startY, CONTENT_WIDTH, maxH)
      .fillColor(bgColor)
      .fill();
  }

  doc
    .rect(PAGE_MARGIN, startY, CONTENT_WIDTH, maxH)
    .lineWidth(0.5)
    .strokeColor(COLORS.slate200)
    .stroke();

  let x = PAGE_MARGIN;
  for (const col of cols) {
    doc
      .font(col.bold ? "Helvetica-Bold" : "Helvetica")
      .fontSize(8.8)
      .fillColor(col.color || COLORS.slate700)
      .text(col.text || "—", x + 5, startY + 6, {
        width: col.width - 10,
        lineGap: 1.5,
      });
    x += col.width;
  }

  doc.y = startY + maxH;
}

function drawHorizontalBar(
  doc: PDFKit.PDFDocument,
  label: string,
  valueText: string,
  percent: number,
  barColor: string
): void {
  ensureSpace(doc, 28);
  const y = doc.y;
  doc
    .font("Helvetica-Bold")
    .fontSize(9)
    .fillColor(COLORS.slate900)
    .text(label, PAGE_MARGIN, y, { width: 280 });
  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(COLORS.slate700)
    .text(valueText, PAGE_MARGIN + 290, y, {
      width: CONTENT_WIDTH - 290,
      align: "right",
    });

  const barY = y + 13;
  doc
    .roundedRect(PAGE_MARGIN, barY, CONTENT_WIDTH, 7, 3)
    .fillColor(COLORS.slate100)
    .fill();

  const clamped = Math.max(0, Math.min(100, percent));
  if (clamped > 0) {
    const fillW = Math.max(6, (CONTENT_WIDTH * clamped) / 100);
    doc
      .roundedRect(PAGE_MARGIN, barY, fillW, 7, 3)
      .fillColor(barColor)
      .fill();
  }
  doc.y = barY + 14;
}

export async function generateProjectReportPdf(
  analysis: AnalysisResult,
  editedBrief: FinalBriefSections
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: PAGE_MARGIN,
      bufferPages: true,
      info: {
        Title: `${editedBrief.projectTitle || analysis.projectTitle} — BriefReady Report`,
        Author: "BriefReady",
        Subject: "Project Requirement Clarification & Brief Analysis",
      },
    });

    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const projectTitle = editedBrief.projectTitle || analysis.projectTitle;
    const generatedDate = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const confirmed = analysis.requirements.filter((r) => r.category === "confirmed");
    const unclear = analysis.requirements.filter((r) => r.category === "unclear");
    const missing = analysis.requirements.filter((r) => r.category === "missing");
    const totalReqs = analysis.requirements.length;

    // =========================================================================
    // PAGE 1: COVER PAGE
    // =========================================================================
    doc.rect(0, 0, 595.28, 175).fillColor(COLORS.navy).fill();

    // Brand Mark in Cover
    doc.roundedRect(PAGE_MARGIN, 46, 28, 28, 6).fillColor(COLORS.blue).fill();
    doc
      .font("Helvetica-Bold")
      .fontSize(14)
      .fillColor(COLORS.white)
      .text("B", PAGE_MARGIN + 9, 53);

    doc
      .font("Helvetica-Bold")
      .fontSize(18)
      .fillColor(COLORS.white)
      .text("BriefReady", PAGE_MARGIN + 38, 51);

    doc
      .font("Helvetica")
      .fontSize(9.5)
      .fillColor("#93C5FD")
      .text(
        "AI-POWERED PROJECT BRIEF REVIEW & REQUIREMENT CLARIFICATION",
        PAGE_MARGIN,
        104,
        { width: CONTENT_WIDTH }
      );

    doc.y = 220;
    doc
      .font("Helvetica-Bold")
      .fontSize(26)
      .fillColor(COLORS.navy)
      .text(projectTitle, PAGE_MARGIN, doc.y, {
        width: CONTENT_WIDTH,
        lineGap: 4,
      });

    doc.y += 10;
    doc
      .font("Helvetica")
      .fontSize(12)
      .fillColor(COLORS.slate500)
      .text(
        "Comprehensive Requirement Triage, Evidence Verification, Risk Assessment & Actionable Project Brief",
        PAGE_MARGIN,
        doc.y,
        { width: CONTENT_WIDTH, lineGap: 3 }
      );

    // Cover Summary Box
    const boxY = Math.max(doc.y + 30, 380);
    doc
      .roundedRect(PAGE_MARGIN, boxY, CONTENT_WIDTH, 165, 8)
      .fillColor(COLORS.slate50)
      .fill();
    doc
      .roundedRect(PAGE_MARGIN, boxY, CONTENT_WIDTH, 165, 8)
      .lineWidth(1)
      .strokeColor(COLORS.slate200)
      .stroke();

    const colW = CONTENT_WIDTH / 2;
    const drawCoverStat = (
      x: number,
      y: number,
      label: string,
      val: string,
      valColor = COLORS.navy
    ) => {
      doc
        .font("Helvetica")
        .fontSize(8.5)
        .fillColor(COLORS.slate500)
        .text(label, x, y, { width: colW - 24 });
      doc
        .font("Helvetica-Bold")
        .fontSize(13)
        .fillColor(valColor)
        .text(val, x, y + 13, { width: colW - 24 });
    };

    drawCoverStat(PAGE_MARGIN + 18, boxY + 18, "Generated Date", generatedDate);
    drawCoverStat(
      PAGE_MARGIN + colW + 10,
      boxY + 18,
      "Analysis Mode",
      analysis.mode === "demo" ? "Sample Demo Mode" : "Live AI Verified",
      analysis.mode === "demo" ? COLORS.amber : COLORS.blue
    );

    drawCoverStat(
      PAGE_MARGIN + 18,
      boxY + 68,
      "Indicative Project Health Score",
      `${analysis.healthScore.score} / 100`,
      analysis.healthScore.score >= 70
        ? COLORS.emerald
        : analysis.healthScore.score >= 45
          ? COLORS.amber
          : COLORS.rose
    );
    drawCoverStat(
      PAGE_MARGIN + colW + 10,
      boxY + 68,
      "Project Complexity",
      analysis.complexity.level
    );

    drawCoverStat(
      PAGE_MARGIN + 18,
      boxY + 118,
      "Requirements Breakdown",
      `${totalReqs} Total  (${confirmed.length} Confirmed · ${unclear.length} Unclear · ${missing.length} Missing)`
    );

    // Cover Footer Disclaimer
    doc
      .font("Helvetica")
      .fontSize(8.5)
      .fillColor(COLORS.slate500)
      .text(
        "Notice: Confirmed requirements are verified verbatim against the original client request. Health score and recommendations represent an indicative AI assessment and do not replace formal client sign-off.",
        PAGE_MARGIN,
        740,
        { width: CONTENT_WIDTH, lineGap: 2 }
      );

    // =========================================================================
    // PAGE 2: EXECUTIVE SUMMARY
    // =========================================================================
    doc.addPage();
    doc.y = 66;
    drawSectionHeading(doc, "Page 2 · Executive Summary", "Executive Summary & Clarity Score");

    drawSubHeading(doc, "Executive Summary");
    drawBodyParagraph(doc, editedBrief.executiveSummary || analysis.summary);

    drawSubHeading(doc, "Project Overview");
    drawBodyParagraph(doc, editedBrief.overview);

    drawSubHeading(doc, "Project Objectives");
    drawBulletList(doc, editedBrief.objectives);

    drawSubHeading(
      doc,
      `Project Health Score: ${analysis.healthScore.score} / 100 (Indicative AI Assessment)`
    );
    drawBodyParagraph(doc, analysis.healthScore.interpretation);

    for (const dim of analysis.healthScore.dimensions) {
      const color =
        dim.status === "strong"
          ? COLORS.emerald
          : dim.status === "moderate"
            ? COLORS.amber
            : COLORS.rose;
      drawHorizontalBar(doc, dim.label, `${dim.score}/100`, dim.score, color);
    }

    doc.y += 4;
    drawBodyParagraph(doc, analysis.healthScore.disclaimer, COLORS.slate500);

    drawSubHeading(doc, "Original Client Request");
    drawBodyParagraph(doc, `"${analysis.originalInput}"`, COLORS.slate700);

    // =========================================================================
    // PAGE 3: REQUIREMENT ANALYSIS
    // =========================================================================
    doc.addPage();
    doc.y = 66;
    drawSectionHeading(
      doc,
      "Page 3 · Requirement Analysis",
      "Confirmed, Unclear & Missing Requirements"
    );

    const renderReqSection = (
      heading: string,
      items: typeof analysis.requirements,
      badgeColor: string
    ) => {
      drawSubHeading(doc, `${heading} (${items.length})`);
      if (items.length === 0) {
        drawBodyParagraph(doc, "No items in this category.", COLORS.slate500);
        return;
      }
      drawKeyValueRow(
        doc,
        [
          { text: "Requirement", width: 130, bold: true, color: COLORS.navy },
          { text: "Details & Rationale", width: 215, bold: true, color: COLORS.navy },
          { text: "Evidence / Risk", width: CONTENT_WIDTH - 345, bold: true, color: COLORS.navy },
        ],
        COLORS.slate100
      );
      for (const req of items) {
        drawKeyValueRow(doc, [
          { text: req.name, width: 130, bold: true, color: badgeColor },
          {
            text: `${req.description}\nReason: ${req.reason}`,
            width: 215,
          },
          {
            text: req.evidence
              ? `Quote: "${req.evidence}"\nPriority: ${req.priority} · Risk: ${req.riskLevel}`
              : `No source quote\nPriority: ${req.priority} · Risk: ${req.riskLevel}`,
            width: CONTENT_WIDTH - 345,
          },
        ]);
      }
      doc.y += 12;
    };

    renderReqSection("A. Confirmed Requirements", confirmed, COLORS.emerald);
    renderReqSection("B. Unclear & Conflicting Requirements", unclear, COLORS.amber);
    renderReqSection("C. Missing Requirements", missing, COLORS.rose);

    // =========================================================================
    // PAGE 4: CONFIDENCE AND EVIDENCE
    // =========================================================================
    doc.addPage();
    doc.y = 66;
    drawSectionHeading(
      doc,
      "Page 4 · Confidence & Evidence",
      "Verbatim Source Verification Ledger"
    );
    drawBodyParagraph(
      doc,
      `Verified verbatim evidence quotes: ${analysis.validationReport.verifiedEvidenceCount}. Auto-downgraded unverified claims: ${analysis.validationReport.downgradedCount}.`
    );

    drawKeyValueRow(
      doc,
      [
        { text: "Requirement", width: 120, bold: true, color: COLORS.navy },
        { text: "Class / Conf.", width: 90, bold: true, color: COLORS.navy },
        { text: "Validation", width: 85, bold: true, color: COLORS.navy },
        { text: "Original Source Sentence", width: CONTENT_WIDTH - 295, bold: true, color: COLORS.navy },
      ],
      COLORS.slate100
    );

    for (const req of analysis.requirements) {
      const statusText = req.evidenceVerified ? "Verified" : "No quote";
      const statusColor = req.evidenceVerified ? COLORS.emerald : COLORS.slate500;
      drawKeyValueRow(doc, [
        { text: req.name, width: 120, bold: true },
        {
          text: `${req.category.toUpperCase()}\n${req.confidence} conf.`,
          width: 90,
        },
        { text: statusText, width: 85, bold: true, color: statusColor },
        {
          text: req.evidence
            ? `"${req.evidence}"`
            : req.category === "missing"
              ? "Missing from request"
              : "No verbatim quote",
          width: CONTENT_WIDTH - 295,
        },
      ]);
    }

    // =========================================================================
    // PAGE 5: RISK ASSESSMENT
    // =========================================================================
    doc.addPage();
    doc.y = 66;
    drawSectionHeading(doc, "Page 5 · Risk Assessment", "Identified Scope & Delivery Risks");

    drawKeyValueRow(
      doc,
      [
        { text: "Risk & Priority", width: 130, bold: true, color: COLORS.navy },
        { text: "Explanation & Impact", width: 205, bold: true, color: COLORS.navy },
        { text: "Suggested Resolution", width: CONTENT_WIDTH - 335, bold: true, color: COLORS.navy },
      ],
      COLORS.slate100
    );

    for (const risk of analysis.risks) {
      const pColor =
        risk.priority === "high"
          ? COLORS.rose
          : risk.priority === "medium"
            ? COLORS.amber
            : COLORS.slate700;
      drawKeyValueRow(doc, [
        {
          text: `${risk.title}\n[${risk.priority.toUpperCase()} PRIORITY]`,
          width: 130,
          bold: true,
          color: pColor,
        },
        {
          text: `${risk.explanation}\nImpact: ${risk.impact}`,
          width: 205,
        },
        { text: risk.suggestedResolution, width: CONTENT_WIDTH - 335 },
      ]);
    }

    if (editedBrief.riskAssessment.length > 0) {
      doc.y += 14;
      drawSubHeading(doc, "Edited Brief Risk Notes");
      drawBulletList(doc, editedBrief.riskAssessment);
    }

    // =========================================================================
    // PAGE 6: PROJECT INSIGHTS
    // =========================================================================
    doc.addPage();
    doc.y = 66;
    drawSectionHeading(
      doc,
      "Page 6 · Project Insights",
      "Coverage Charts, Complexity & AI Recommendations"
    );

    drawSubHeading(doc, "Requirement Coverage Distribution");
    const pct = (n: number) => (totalReqs === 0 ? 0 : Math.round((n / totalReqs) * 100));
    drawHorizontalBar(
      doc,
      "Confirmed Requirements",
      `${confirmed.length} (${pct(confirmed.length)}%)`,
      pct(confirmed.length),
      COLORS.emerald
    );
    drawHorizontalBar(
      doc,
      "Unclear / Conflicting Requirements",
      `${unclear.length} (${pct(unclear.length)}%)`,
      pct(unclear.length),
      COLORS.amber
    );
    drawHorizontalBar(
      doc,
      "Missing Requirements",
      `${missing.length} (${pct(missing.length)}%)`,
      pct(missing.length),
      COLORS.rose
    );

    doc.y += 8;
    drawSubHeading(doc, "Risk & Priority Matrix Distribution");
    const highItems = analysis.requirements.filter((r) => r.priority === "high").length;
    const medItems = analysis.requirements.filter((r) => r.priority === "medium").length;
    const lowItems = analysis.requirements.filter((r) => r.priority === "low").length;
    const prioTotal = Math.max(1, highItems + medItems + lowItems);
    drawHorizontalBar(
      doc,
      "High Priority Gaps",
      `${highItems} items`,
      Math.round((highItems / prioTotal) * 100),
      COLORS.rose
    );
    drawHorizontalBar(
      doc,
      "Medium Priority Gaps",
      `${medItems} items`,
      Math.round((medItems / prioTotal) * 100),
      COLORS.amber
    );
    drawHorizontalBar(
      doc,
      "Low Priority Gaps",
      `${lowItems} items`,
      Math.round((lowItems / prioTotal) * 100),
      COLORS.blue
    );

    doc.y += 8;
    drawSubHeading(doc, `Project Complexity Classification: ${analysis.complexity.level}`);
    drawBodyParagraph(doc, analysis.complexity.summary);
    drawBulletList(doc, analysis.complexity.factors);

    drawSubHeading(doc, "Actionable AI Recommendations (Advisory)");
    drawBulletList(doc, editedBrief.aiRecommendations);

    // =========================================================================
    // PAGE 7: CLIENT CLARIFICATION QUESTIONS
    // =========================================================================
    doc.addPage();
    doc.y = 66;
    drawSectionHeading(
      doc,
      "Page 7 · Client Clarification Questions",
      "Prioritized Discovery Questions"
    );

    drawKeyValueRow(
      doc,
      [
        { text: "#", width: 28, bold: true, color: COLORS.navy },
        { text: "Priority", width: 65, bold: true, color: COLORS.navy },
        { text: "Question & Client Answer", width: 235, bold: true, color: COLORS.navy },
        { text: "Related Requirement & Reason", width: CONTENT_WIDTH - 328, bold: true, color: COLORS.navy },
      ],
      COLORS.slate100
    );

    analysis.clientQuestions.forEach((q, idx) => {
      const pColor =
        q.priority === "high"
          ? COLORS.rose
          : q.priority === "medium"
            ? COLORS.amber
            : COLORS.slate700;
      const answerPart = q.answer?.trim()
        ? `\nClient Answer: ${q.answer.trim()}`
        : "\nClient Answer: [Pending]";
      drawKeyValueRow(doc, [
        { text: String(idx + 1).padStart(2, "0"), width: 28, bold: true },
        { text: q.priority.toUpperCase(), width: 65, bold: true, color: pColor },
        { text: `${q.question}${answerPart}`, width: 235 },
        {
          text: `${q.relatedRequirement}\n${q.reason}`,
          width: CONTENT_WIDTH - 328,
        },
      ]);
    });

    // =========================================================================
    // PAGE 8: DELIVERABLES & FINAL BRIEF
    // =========================================================================
    doc.addPage();
    doc.y = 66;
    drawSectionHeading(
      doc,
      "Page 8 · Deliverables & Final Brief",
      "Deliverables Checklist, Specifications & Next Steps"
    );

    const completedCount = analysis.deliverables.filter((d) => d.completed).length;
    const totalDel = analysis.deliverables.length;
    const delPct = totalDel === 0 ? 0 : Math.round((completedCount / totalDel) * 100);
    drawHorizontalBar(
      doc,
      "Deliverables Checklist Completion",
      `${completedCount}/${totalDel} (${delPct}%)`,
      delPct,
      COLORS.blue
    );

    drawKeyValueRow(
      doc,
      [
        { text: "Status", width: 70, bold: true, color: COLORS.navy },
        { text: "Deliverable", width: 165, bold: true, color: COLORS.navy },
        { text: "Description", width: CONTENT_WIDTH - 235, bold: true, color: COLORS.navy },
      ],
      COLORS.slate100
    );

    for (const del of analysis.deliverables) {
      drawKeyValueRow(doc, [
        {
          text: del.completed ? "[DONE]" : "[PENDING]",
          width: 70,
          bold: true,
          color: del.completed ? COLORS.emerald : COLORS.slate500,
        },
        { text: del.name, width: 165, bold: true },
        { text: del.description, width: CONTENT_WIDTH - 235 },
      ]);
    }

    doc.y += 14;
    drawSubHeading(doc, "Functional Requirements");
    drawBulletList(doc, editedBrief.functionalRequirements);

    drawSubHeading(doc, "Non-Functional Requirements (Supported or Proposed)");
    drawBulletList(doc, editedBrief.nonFunctionalRequirements);

    drawSubHeading(doc, "Technical Considerations (Facts vs. Suggestions)");
    drawBulletList(doc, editedBrief.technicalConsiderations);

    drawSubHeading(doc, "Next Steps");
    drawBulletList(doc, editedBrief.nextSteps);

    // =========================================================================
    // RUNNING HEADERS & FOOTERS ON PAGES 2..N
    // =========================================================================
    const pageRange = doc.bufferedPageRange();
    const totalPages = pageRange.count;

    for (let i = 1; i < totalPages; i++) {
      doc.switchToPage(i);
      const savedY = doc.y;

      // Top Header
      doc
        .font("Helvetica-Bold")
        .fontSize(8.5)
        .fillColor(COLORS.navy)
        .text("BriefReady", PAGE_MARGIN, 28, { lineBreak: false });
      doc
        .font("Helvetica")
        .fontSize(8.5)
        .fillColor(COLORS.slate500)
        .text(projectTitle, PAGE_MARGIN + 70, 28, {
          width: CONTENT_WIDTH - 70,
          align: "right",
          lineBreak: false,
        });
      doc
        .moveTo(PAGE_MARGIN, 44)
        .lineTo(PAGE_MARGIN + CONTENT_WIDTH, 44)
        .lineWidth(0.5)
        .strokeColor(COLORS.slate200)
        .stroke();

      // Bottom Footer
      doc
        .moveTo(PAGE_MARGIN, 800)
        .lineTo(PAGE_MARGIN + CONTENT_WIDTH, 800)
        .lineWidth(0.5)
        .strokeColor(COLORS.slate200)
        .stroke();
      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor(COLORS.slate500)
        .text(`Generated ${generatedDate} · Confidential Project Brief`, PAGE_MARGIN, 808, {
          lineBreak: false,
        });
      doc
        .font("Helvetica-Bold")
        .fontSize(8)
        .fillColor(COLORS.slate700)
        .text(`Page ${i + 1} of ${totalPages}`, PAGE_MARGIN, 808, {
          width: CONTENT_WIDTH,
          align: "right",
          lineBreak: false,
        });

      doc.y = savedY;
    }

    doc.end();
  });
}
