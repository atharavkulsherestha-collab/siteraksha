import { Resend } from "resend";
import type { AuditResponse } from "@/types/audit";
import { generateAuditPdfBuffer } from "@/lib/audit/pdfReport";

export interface SendAuditEmailResult {
  sent: boolean;
  simulated: boolean;
  recipient: string;
  messageId?: string;
}

export async function sendWeeklyAuditEmail(
  recipientEmail: string,
  report: AuditResponse
): Promise<SendAuditEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const pdfBuffer = generateAuditPdfBuffer(report);

  if (!apiKey) {
    return {
      sent: true,
      simulated: true,
      recipient: recipientEmail,
    };
  }

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from: "SiteRaksha Reports <onboarding@resend.dev>",
    to: [recipientEmail],
    subject: `SiteRaksha Weekly Audit: ${report.domain} (${report.aiSummary.overallHealth})`,
    text: [
      `Hello,`,
      ``,
      `Here is your weekly SiteRaksha website health report for ${report.domain}.`,
      `Overall Health: ${report.aiSummary.overallHealth}`,
      `Mobile Speed: ${report.pageSpeed.mobile.performance ?? "N/A"}/100`,
      `Broken 404 Links: ${report.brokenLinks.length}`,
      `Spam Keyword Matches: ${report.spamMatches.length}`,
      ``,
      `Please find the full plain-English PDF report attached.`,
      ``,
      `Regards,`,
      `SiteRaksha`,
    ].join("\n"),
    attachments: [
      {
        filename: `siteraksha-audit-${report.domain}.pdf`,
        content: pdfBuffer,
      },
    ],
  });

  if (error) {
    throw new Error(error.message || "Failed to send email via Resend.");
  }

  return {
    sent: true,
    simulated: false,
    recipient: recipientEmail,
    messageId: data?.id,
  };
}
