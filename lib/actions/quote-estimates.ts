"use server";

import { listHistoricalProjectsForEstimates } from "@/lib/db/estimate-history";
import { getProject } from "@/lib/db/projects";
import {
  buildQuoteEstimateResult,
  extractHistoricalItemRecords,
  type HistoricalProjectRow,
} from "@/lib/estimate/quote-estimates";import type { QuoteEstimateResult } from "@/lib/estimate/types";
import { tr } from "@/lib/i18n/tr";
import {
  isQuotingPhase,
  parseProjectSpec,
} from "@/lib/types/project-spec";

export type GenerateQuoteEstimatesActionResult = {
  error: string | null;
  estimates?: QuoteEstimateResult;
};

export async function generateQuoteEstimatesAction(  projectId: string
): Promise<GenerateQuoteEstimatesActionResult> {
  const projectResult = await getProject(projectId);

  if (projectResult.error || !projectResult.data) {
    return { error: projectResult.error ?? tr.quoteEstimateGenerateError };
  }

  const project = projectResult.data;

  if (!isQuotingPhase(project.spec, project.status)) {
    return { error: tr.quoteEstimateNotAllowed };
  }

  const parsed = parseProjectSpec(project.spec, project.status);
  const lines = parsed.quote.lines;

  if (lines.length === 0) {
    return { error: tr.quoteEstimateNoLines };
  }

  const historicalResult = await listHistoricalProjectsForEstimates(projectId);

  if (historicalResult.error) {
    return { error: historicalResult.error };
  }

  const estimates = buildQuoteEstimateResult(
    project.title,
    lines,
    historicalResult.data ?? []
  );

  return {
    error: null,
    estimates,
  };
}

export async function loadHistoricalEstimateContext(projectId: string): Promise<{
  records: ReturnType<typeof extractHistoricalItemRecords>;
  projects: HistoricalProjectRow[];
  error: string | null;
}> {
  const historicalResult = await listHistoricalProjectsForEstimates(projectId);

  if (historicalResult.error || !historicalResult.data) {
    return { records: [], projects: [], error: historicalResult.error };
  }

  return {
    records: extractHistoricalItemRecords(historicalResult.data),
    projects: historicalResult.data,
    error: null,
  };
}

export async function loadHistoricalRecordsForProject(projectId: string) {
  const context = await loadHistoricalEstimateContext(projectId);
  return {
    records: context.records,
    error: context.error,
  };
}
