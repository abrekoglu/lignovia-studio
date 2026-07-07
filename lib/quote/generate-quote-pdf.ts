import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

import { formatTry } from "@/lib/format/currency";
import { formatProjectDeadline } from "@/lib/format/deadline";
import { tr } from "@/lib/i18n/tr";
import { calculateQuoteLineTotal, calculateQuoteTotal } from "@/lib/quote/quote-utils";
import { pdfSafeText } from "@/lib/quote/pdf-text";
import type { ProjectWithItems } from "@/lib/types/database";
import { parseProjectSpec } from "@/lib/types/project-spec";

const margin = 50;
const lineHeight = 16;

function drawText(
  page: ReturnType<PDFDocument["addPage"]>,
  text: string,
  x: number,
  y: number,
  size: number,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
  color = rgb(0.1, 0.1, 0.1)
) {
  page.drawText(pdfSafeText(text), { x, y, size, font, color });
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }

  if (current) {
    lines.push(current);
  }

  return lines.length > 0 ? lines : [""];
}

export async function generateQuotePdf(project: ProjectWithItems): Promise<Uint8Array> {
  const spec = parseProjectSpec(project.spec, project.status);
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  let page = pdf.addPage([595.28, 841.89]);
  let y = page.getHeight() - margin;

  drawText(page, tr.appName, margin, y, 18, bold);
  y -= 24;
  drawText(page, tr.quotePdfTitle, margin, y, 14, bold);
  y -= 28;

  drawText(page, `${tr.quotePdfProject}: ${project.title}`, margin, y, 11, regular);
  y -= lineHeight;
  drawText(page, `${tr.quotePdfClient}: ${project.client.name}`, margin, y, 11, regular);
  y -= lineHeight;

  const quoteDate = spec.quote.approved_at ?? new Date().toISOString();
  drawText(
    page,
    `${tr.quotePdfDate}: ${new Date(quoteDate).toLocaleDateString("tr-TR")}`,
    margin,
    y,
    11,
    regular
  );
  y -= lineHeight;

  if (spec.estimated_deadline) {
    drawText(
      page,
      `${tr.quoteEstimatedDeadline}: ${formatProjectDeadline(spec.estimated_deadline, project.priority)}`,
      margin,
      y,
      11,
      regular
    );
    y -= lineHeight;
  }

  y -= 12;
  drawText(page, tr.quotePdfLinesHeader, margin, y, 11, bold);
  y -= 20;

  const colDesc = margin;
  const colQty = 340;
  const colUnit = 400;
  const colTotal = 480;

  drawText(page, tr.quoteLineDescription, colDesc, y, 9, bold);
  drawText(page, tr.quoteLineQuantity, colQty, y, 9, bold);
  drawText(page, tr.quoteLineUnitPrice, colUnit, y, 9, bold);
  drawText(page, tr.quoteLineTotal, colTotal, y, 9, bold);
  y -= 8;
  page.drawLine({
    start: { x: margin, y },
    end: { x: page.getWidth() - margin, y },
    thickness: 0.5,
    color: rgb(0.75, 0.75, 0.75),
  });
  y -= 16;

  for (const line of spec.quote.lines) {
    const lineTotal = calculateQuoteLineTotal(line);
    const descLines = wrapText(line.description, 42);

    for (let index = 0; index < descLines.length; index += 1) {
      if (y < margin + 80) {
        page = pdf.addPage([595.28, 841.89]);
        y = page.getHeight() - margin;
      }

      drawText(page, descLines[index] ?? "", colDesc, y, 10, regular);

      if (index === 0) {
        drawText(page, String(line.quantity), colQty, y, 10, regular);
        drawText(page, formatTry(line.unit_price), colUnit, y, 10, regular);
        drawText(page, formatTry(lineTotal), colTotal, y, 10, regular);
      }

      y -= lineHeight;
    }
  }

  y -= 8;
  page.drawLine({
    start: { x: margin, y },
    end: { x: page.getWidth() - margin, y },
    thickness: 0.5,
    color: rgb(0.75, 0.75, 0.75),
  });
  y -= 20;

  const total = calculateQuoteTotal(spec.quote.lines);
  drawText(page, tr.quotePdfGrandTotal, colUnit - 20, y, 11, bold);
  drawText(page, formatTry(total), colTotal, y, 11, bold);
  y -= 28;

  if (spec.quote.notes?.trim()) {
    drawText(page, tr.quoteNotes, margin, y, 11, bold);
    y -= lineHeight;

    for (const noteLine of wrapText(spec.quote.notes.trim(), 80)) {
      if (y < margin + 40) {
        page = pdf.addPage([595.28, 841.89]);
        y = page.getHeight() - margin;
      }

      drawText(page, noteLine, margin, y, 10, regular);
      y -= lineHeight;
    }
  }

  y -= 24;
  drawText(page, tr.quotePdfFooter, margin, y, 9, regular, rgb(0.45, 0.45, 0.45));

  return pdf.save();
}

export function quotePdfFilename(projectTitle: string): string {
  const slug = projectTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

  return `teklif-${slug || "proje"}.pdf`;
}
