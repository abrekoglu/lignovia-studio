import { notFound } from "next/navigation";

import { getProject } from "@/lib/db/projects";
import {
  generateQuotePdf,
  quotePdfFilename,
} from "@/lib/quote/generate-quote-pdf";
import { isQuotingPhase } from "@/lib/types/project-spec";

export const runtime = "nodejs";

type QuotePdfRouteProps = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: QuotePdfRouteProps) {
  const { id } = await params;
  const projectResult = await getProject(id);

  if (projectResult.error || !projectResult.data) {
    notFound();
  }

  const project = projectResult.data;

  if (!isQuotingPhase(project.spec, project.status)) {
    notFound();
  }

  const pdfBytes = await generateQuotePdf(project);
  const filename = quotePdfFilename(project.title);

  return new Response(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
