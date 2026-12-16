import { jsPDF } from "jspdf";
import type { AuditResponse } from "@/types/audit";

export function buildAuditPdfDocument(report: AuditResponse): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 50;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 50) {
      doc.addPage();
      y = 50;
    }
  };

  const addWrappedText = (
    text: string,
    x: number,
    fontSize: number,
    color: [number, number, number]
  ) => {
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text.replace(/\u2014/g, ", "), maxWidth - (x - margin));
    for (const line of lines) {
      ensureSpace(fontSize * 1.4);
      doc.text(line, x, y);
      y += fontSize * 1.4;
    }
  };

  doc.setFillColor(30, 58, 138);
  doc.rect(0, 0, pageWidth, 72, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(253, 252, 251);
  doc.text("SiteRaksha", margin, 36);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Website Health & Security Audit Report", margin, 54);

  const formattedDate = new Date(report.auditedAt).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  doc.text(formattedDate, pageWidth - margin, 54, { align: "right" });

  y = 102;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(24, 24, 27);
  doc.text(`Domain: ${report.domain}`, margin, y);
  y += 20;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  const healthColor: [number, number, number] =
    report.aiSummary.overallHealth === "Healthy"
      ? [21, 128, 61]
      : report.aiSummary.overallHealth === "Needs Attention"
      ? [180, 83, 9]
      : [185, 28, 28];
  doc.setTextColor(...healthColor);
  doc.text(`Overall Health: ${report.aiSummary.overallHealth}`, margin, y);
  y += 22;

  doc.setDrawColor(228, 228, 231);
  doc.setFillColor(248, 247, 244);
  doc.roundedRect(margin, y, maxWidth, 64, 4, 4, "FD");

  const colW = maxWidth / 4;
  const metrics = [
    {
      label: "Mobile Speed",
      val:
        report.pageSpeed.mobile.performance !== null
          ? `${report.pageSpeed.mobile.performance}/100`
          : "N/A",
    },
    {
      label: "Desktop Speed",
      val:
        report.pageSpeed.desktop.performance !== null
          ? `${report.pageSpeed.desktop.performance}/100`
          : "N/A",
    },
    { label: "Broken 404 Links", val: `${report.brokenLinks.length} Found` },
    {
      label: "Spam Keywords",
      val: report.spamMatches.length > 0 ? `Alert (${report.spamMatches.length})` : "Clean",
    },
  ];

  metrics.forEach((m, idx) => {
    const cx = margin + idx * colW + 12;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(82, 82, 91);
    doc.text(m.label, cx, y + 22);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(24, 24, 27);
    doc.text(m.val, cx, y + 44);
  });

  y += 88;

  ensureSpace(40);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(185, 28, 28);
  doc.text(`Critical Issues (${report.aiSummary.criticalIssues.length})`, margin, y);
  y += 18;

  if (report.aiSummary.criticalIssues.length === 0) {
    doc.setFont("helvetica", "normal");
    addWrappedText(
      "No critical security or availability issues were found.",
      margin,
      10,
      [82, 82, 91]
    );
    y += 8;
  } else {
    for (const issue of report.aiSummary.criticalIssues) {
      ensureSpace(48);
      doc.setFont("helvetica", "bold");
      addWrappedText(`- ${issue.title} (${issue.impact})`, margin, 10.5, [24, 24, 27]);
      doc.setFont("helvetica", "normal");
      addWrappedText(issue.plainEnglishExplanation, margin + 10, 9.5, [82, 82, 91]);
      y += 6;
    }
  }

  y += 10;

  ensureSpace(40);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(180, 83, 9);
  doc.text(`UX & Speed Warnings (${report.aiSummary.uxAndSpeedWarnings.length})`, margin, y);
  y += 18;

  if (report.aiSummary.uxAndSpeedWarnings.length === 0) {
    doc.setFont("helvetica", "normal");
    addWrappedText("No UX or speed warnings detected.", margin, 10, [82, 82, 91]);
    y += 8;
  } else {
    for (const warn of report.aiSummary.uxAndSpeedWarnings) {
      ensureSpace(44);
      doc.setFont("helvetica", "bold");
      addWrappedText(`- ${warn.title}`, margin, 10.5, [24, 24, 27]);
      doc.setFont("helvetica", "normal");
      addWrappedText(warn.detail, margin + 10, 9.5, [82, 82, 91]);
      y += 6;
    }
  }

  y += 10;

  if (report.spamMatches.length > 0) {
    ensureSpace(40);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(185, 28, 28);
    doc.text(`SEO Spam & Malware Offending URLs (${report.spamMatches.length})`, margin, y);
    y += 18;

    doc.setFont("helvetica", "normal");
    for (const match of report.spamMatches) {
      ensureSpace(24);
      addWrappedText(
        `- ${match.location} -> Keyword: "${match.keyword}"`,
        margin,
        9.5,
        [24, 24, 27]
      );
    }
    y += 10;
  }

  if (report.brokenLinks.length > 0) {
    ensureSpace(40);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(185, 28, 28);
    doc.text(`Broken & Error Page URLs (${report.brokenLinks.length})`, margin, y);
    y += 18;

    doc.setFont("helvetica", "normal");
    for (const link of report.brokenLinks) {
      ensureSpace(24);
      addWrappedText(
        `- ${link.url} -> HTTP ${link.status} Not Found (${link.source})`,
        margin,
        9.5,
        [24, 24, 27]
      );
    }
    y += 10;
  }

  if (report.granularFindings) {
    const gf = report.granularFindings;
    const hasGranular =
      gf.emptyPages.length > 0 ||
      gf.brokenImages.length > 0 ||
      gf.deadNavLinks.length > 0 ||
      gf.leakedErrors.length > 0;
    if (hasGranular) {
      ensureSpace(40);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(180, 83, 9);
      doc.text("Granular UX & Content Checks", margin, y);
      y += 18;

      doc.setFont("helvetica", "normal");
      for (const ep of gf.emptyPages) {
        addWrappedText(`- Empty / Soft 404 Page: ${ep.url} (${ep.textLength} chars)`, margin, 9.5, [24, 24, 27]);
      }
      for (const bi of gf.brokenImages) {
        addWrappedText(
          `- Images on ${bi.pageUrl}: ${bi.brokenCount} broken, ${bi.placeholderCount} placeholder`,
          margin,
          9.5,
          [24, 24, 27]
        );
      }
      for (const dl of gf.deadNavLinks) {
        addWrappedText(`- Dead href="#" links on ${dl.pageUrl}: ${dl.count}`, margin, 9.5, [24, 24, 27]);
      }
      for (const le of gf.leakedErrors) {
        addWrappedText(`- Leaked errors/shortcodes on ${le.pageUrl}: ${le.matches.join(", ")}`, margin, 9.5, [24, 24, 27]);
      }
      y += 10;
    }
  }

  ensureSpace(40);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(21, 128, 61);
  doc.text(`Working Well (${report.aiSummary.workingWell.length})`, margin, y);
  y += 18;

  doc.setFont("helvetica", "normal");
  for (const item of report.aiSummary.workingWell) {
    ensureSpace(24);
    addWrappedText(`- ${item}`, margin, 10, [24, 24, 27]);
  }

  // Embed Mobile & Desktop Screenshots if captured
  if (
    report.screenshots?.mobile ||
    report.screenshots?.desktop ||
    report.screenshots?.offendingPage
  ) {
    ensureSpace(240);
    y += 14;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(24, 24, 27);
    doc.text("Captured Page Screenshots (Evidence)", margin, y);
    y += 14;

    const startY = y;
    let maxImgHeight = 0;

    if (report.screenshots.mobile) {
      try {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(82, 82, 91);
        doc.text("Mobile (390x844)", margin, startY + 10);
        doc.addImage(report.screenshots.mobile, "JPEG", margin, startY + 16, 110, 195);
        maxImgHeight = Math.max(maxImgHeight, 215);
      } catch {
        // Skip invalid image data
      }
    }

    if (report.screenshots.desktop) {
      try {
        const dx = report.screenshots.mobile ? margin + 140 : margin;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(82, 82, 91);
        doc.text("Desktop (1280x800)", dx, startY + 10);
        doc.addImage(report.screenshots.desktop, "JPEG", dx, startY + 16, 280, 175);
        maxImgHeight = Math.max(maxImgHeight, 195);
      } catch {
        // Skip invalid image data
      }
    }

    y = startY + maxImgHeight + 10;

    if (report.screenshots.offendingPage) {
      try {
        ensureSpace(220);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(185, 28, 28);
        doc.text(
          `Offending Page Evidence: ${report.screenshots.offendingPage.url} (${report.screenshots.offendingPage.reason})`,
          margin,
          y + 10
        );
        doc.addImage(report.screenshots.offendingPage.image, "JPEG", margin, y + 18, 320, 195);
        y += 225;
      } catch {
        // Skip invalid image data
      }
    }
  }

  ensureSpace(40);
  y += 16;
  doc.setDrawColor(228, 228, 231);
  doc.line(margin, y, pageWidth - margin, y);
  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(113, 113, 122);
  doc.text(
    "Generated by SiteRaksha | Automated Website Health & Security Monitoring",
    margin,
    y
  );

  return doc;
}

export function downloadAuditPdf(report: AuditResponse) {
  const doc = buildAuditPdfDocument(report);
  doc.save(`siteraksha-audit-${report.domain}.pdf`);
}

export function generateAuditPdfBuffer(report: AuditResponse): Buffer {
  const doc = buildAuditPdfDocument(report);
  const arrayBuffer = doc.output("arraybuffer");
  return Buffer.from(arrayBuffer);
}
