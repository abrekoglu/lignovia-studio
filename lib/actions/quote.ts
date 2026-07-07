"use server";

import { revalidatePath } from "next/cache";

import { loadHistoricalEstimateContext } from "@/lib/actions/quote-estimates";
import { finalizeQuote, getProject, updateProjectSpec } from "@/lib/db/projects";
import {
  buildQuoteEstimateResult,
  enrichQuoteLinesWithEstimates,
} from "@/lib/estimate/quote-estimates";
import { tr } from "@/lib/i18n/tr";
import {
  calculateQuoteTotal,
  normalizeQuoteLines,
  seedQuoteLinesFromItems,
} from "@/lib/quote/quote-utils";
import {
  isPlanApproved,
  isQuoteDraft,
  isQuoteSent,
  parseProjectSpec,
  type QuoteLine,
} from "@/lib/types/project-spec";

export type QuoteActionResult = {
  error: string | null;
  projectId?: string;
};

export type QuoteDraftInput = {
  lines: QuoteLine[];
  notes: string | null;
  estimated_deadline: string | null;
};

function revalidateQuotePaths(projectId: string) {
  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/quote.pdf`);
}

function validateQuoteDraft(input: QuoteDraftInput): {
  lines: QuoteLine[];
  notes: string | null;
  estimated_deadline: string | null;
  error: string | null;
} {
  const lines = normalizeQuoteLines(input.lines);

  if (lines.length === 0) {
    return {
      lines,
      notes: input.notes?.trim() || null,
      estimated_deadline: input.estimated_deadline || null,
      error: tr.quoteSaveNoLines,
    };
  }

  return {
    lines,
    notes: input.notes?.trim() || null,
    estimated_deadline: input.estimated_deadline || null,
    error: null,
  };
}

export async function startQuotingAction(
  projectId: string
): Promise<QuoteActionResult> {
  const projectResult = await getProject(projectId);

  if (projectResult.error || !projectResult.data) {
    return { error: projectResult.error ?? tr.quoteStartError };
  }

  const project = projectResult.data;

  if (!isPlanApproved(project.spec, project.status)) {
    return { error: tr.quoteStartPlanRequired };
  }

  const parsed = parseProjectSpec(project.spec, project.status);
  let lines =
    parsed.quote.lines.length > 0
      ? parsed.quote.lines
      : seedQuoteLinesFromItems(project.project_items);

  const historical = await loadHistoricalEstimateContext(projectId);
  if (historical.records.length > 0) {
    lines = enrichQuoteLinesWithEstimates(lines, historical.records);
  }

  const estimateResult =
    historical.projects.length > 0
      ? buildQuoteEstimateResult(project.title, lines, historical.projects)
      : null;

  const result = await updateProjectSpec(projectId, {
    phase: "quoting",
    estimated_deadline:
      estimateResult?.deadlineSuggested ?? parsed.estimated_deadline,
    quote: {
      ...parsed.quote,
      lines,
    },
  });

  if (result.error || !result.data) {
    return { error: result.error ?? tr.quoteStartError };
  }

  revalidateQuotePaths(projectId);

  return { error: null, projectId };
}

export async function saveQuoteAction(
  projectId: string,
  input: QuoteDraftInput
): Promise<QuoteActionResult> {
  const projectResult = await getProject(projectId);

  if (projectResult.error || !projectResult.data) {
    return { error: projectResult.error ?? tr.quoteSaveError };
  }

  const project = projectResult.data;

  if (!isQuoteDraft(project.spec, project.status) && !isQuoteSent(project.spec, project.status)) {
    return { error: tr.quoteSaveNotAllowed };
  }

  if (isQuoteSent(project.spec, project.status)) {
    return { error: tr.quoteSaveNotAllowed };
  }

  const validated = validateQuoteDraft(input);

  if (validated.error) {
    return { error: validated.error };
  }

  const total = calculateQuoteTotal(validated.lines);
  const parsed = parseProjectSpec(project.spec, project.status);

  const result = await updateProjectSpec(projectId, {
    phase: "quoting",
    estimated_deadline: validated.estimated_deadline,
    estimated_price: total,
    quote: {
      ...parsed.quote,
      lines: validated.lines,
      notes: validated.notes,
    },
  });

  if (result.error || !result.data) {
    return { error: result.error ?? tr.quoteSaveError };
  }

  revalidateQuotePaths(projectId);

  return { error: null, projectId };
}

export async function sendQuoteAction(
  projectId: string,
  input: QuoteDraftInput
): Promise<QuoteActionResult> {
  const projectResult = await getProject(projectId);

  if (projectResult.error || !projectResult.data) {
    return { error: projectResult.error ?? tr.quoteSendError };
  }

  const project = projectResult.data;

  if (!isQuoteDraft(project.spec, project.status)) {
    return { error: tr.quoteSendNotAllowed };
  }

  const validated = validateQuoteDraft(input);

  if (validated.error) {
    return { error: validated.error };
  }

  const total = calculateQuoteTotal(validated.lines);
  const parsed = parseProjectSpec(project.spec, project.status);

  const result = await finalizeQuote(projectId, {
    quoted_price: total,
    estimated_deadline: validated.estimated_deadline,
    estimated_price: total,
    quote: {
      ...parsed.quote,
      lines: validated.lines,
      notes: validated.notes,
      approved_at: null,
    },
  });

  if (result.error || !result.data) {
    return { error: result.error ?? tr.quoteSendError };
  }

  revalidateQuotePaths(projectId);

  return { error: null, projectId };
}
