import type { ProjectItem } from "@/lib/types/database";
import { parseProjectSpec, type QuoteLine } from "@/lib/types/project-spec";

import {
  matchComponentNames,
  MIN_MATCH_SCORE,
  normalizeComponentName,
} from "@/lib/estimate/normalize-name";
import type {
  HistoricalItemRecord,
  MatchQuality,
  QuoteEstimateResult,
  QuoteLineEstimate,
} from "@/lib/estimate/types";

export type HistoricalProjectRow = {
  id: string;
  title: string;
  status: string;
  created_at: string;
  deadline: string | null;
  quoted_price: number | null;
  spec: Record<string, unknown>;
  project_items: Pick<ProjectItem, "id" | "name">[];
};

function daysBetween(startIso: string, endDate: string): number | null {
  const start = new Date(startIso);
  const end = new Date(`${endDate}T12:00:00`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null;
  }

  const diffMs = end.getTime() - start.getTime();
  return Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));
}

function projectDurationDays(project: HistoricalProjectRow): number | null {
  if (project.deadline) {
    return daysBetween(project.created_at, project.deadline);
  }

  const spec = parseProjectSpec(project.spec, project.status as never);
  if (spec.estimated_deadline) {
    return daysBetween(project.created_at, spec.estimated_deadline);
  }

  return null;
}

function itemNameById(
  items: Pick<ProjectItem, "id" | "name">[]
): Map<string, string> {
  return new Map(items.map((item) => [item.id, item.name]));
}

export function extractHistoricalItemRecords(
  projects: HistoricalProjectRow[]
): HistoricalItemRecord[] {
  const records: HistoricalItemRecord[] = [];

  for (const project of projects) {
    const durationDays = projectDurationDays(project);
    const spec = parseProjectSpec(project.spec, project.status as never);
    const itemNames = itemNameById(project.project_items);

    for (const line of spec.quote.lines) {
      if (line.unit_price <= 0) {
        continue;
      }

      const linkedName = line.project_item_id
        ? itemNames.get(line.project_item_id)
        : null;
      const displayName = linkedName ?? line.description;

      if (!displayName.trim()) {
        continue;
      }

      records.push({
        normalizedName: normalizeComponentName(displayName),
        displayName: displayName.trim(),
        unitPrice: line.unit_price,
        projectId: project.id,
        projectTitle: project.title,
        projectDurationDays: durationDays,
      });
    }

    if (spec.quote.lines.length === 0 && project.quoted_price != null && project.quoted_price > 0) {
      for (const item of project.project_items) {
        const share = project.quoted_price / project.project_items.length;
        records.push({
          normalizedName: normalizeComponentName(item.name),
          displayName: item.name,
          unitPrice: Math.round(share * 100) / 100,
          projectId: project.id,
          projectTitle: project.title,
          projectDurationDays: durationDays,
        });
      }
    }
  }

  return records;
}

function median(values: number[]): number {
  if (values.length === 0) {
    return 0;
  }

  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 0) {
    return Math.round(((sorted[mid - 1] + sorted[mid]) / 2) * 100) / 100;
  }

  return sorted[mid];
}

function addDaysIso(from: Date, days: number): string {
  const next = new Date(from);
  next.setDate(next.getDate() + days);
  return next.toISOString().slice(0, 10);
}

function findMatchingRecords(
  description: string,
  records: HistoricalItemRecord[]
): HistoricalItemRecord[] {
  const matches: HistoricalItemRecord[] = [];

  for (const record of records) {
    const match = matchComponentNames(description, record.displayName);
    if (match && match.score >= MIN_MATCH_SCORE) {
      matches.push(record);
    }
  }

  return matches;
}

function bestMatchQuality(
  description: string,
  records: HistoricalItemRecord[]
): MatchQuality | null {
  let best: MatchQuality | null = null;
  let bestScore = 0;

  for (const record of records) {
    const match = matchComponentNames(description, record.displayName);
    if (match && match.score >= MIN_MATCH_SCORE && match.score > bestScore) {
      bestScore = match.score;
      best = match.quality;
    }
  }

  return best;
}

export function buildQuoteLineEstimate(
  line: QuoteLine,
  records: HistoricalItemRecord[]
): QuoteLineEstimate {
  const matches = findMatchingRecords(line.description, records);
  const prices = matches.map((record) => record.unitPrice);
  const durations = matches
    .map((record) => record.projectDurationDays)
    .filter((value): value is number => value != null);
  const referenceProjects = [...new Set(matches.map((record) => record.projectTitle))].slice(
    0,
    3
  );

  return {
    lineId: line.id,
    description: line.description,
    quantity: line.quantity,
    unitPriceMin: prices.length > 0 ? Math.min(...prices) : null,
    unitPriceMax: prices.length > 0 ? Math.max(...prices) : null,
    unitPriceSuggested: prices.length > 0 ? median(prices) : null,
    durationDaysMin: durations.length > 0 ? Math.min(...durations) : null,
    durationDaysMax: durations.length > 0 ? Math.max(...durations) : null,
    durationDaysSuggested: durations.length > 0 ? median(durations) : null,
    sampleCount: matches.length,
    referenceProjects,
    source: "gecmis_proje",
    matchQuality: bestMatchQuality(line.description, matches),
  };
}

export function buildQuoteEstimateResult(
  projectTitle: string,
  lines: QuoteLine[],
  historicalProjects: HistoricalProjectRow[]
): QuoteEstimateResult {
  const records = extractHistoricalItemRecords(historicalProjects);
  const lineEstimates = lines.map((line) => buildQuoteLineEstimate(line, records));
  const matchedLines = lineEstimates.filter((line) => line.sampleCount > 0);
  const durationSuggestions = matchedLines
    .map((line) => line.durationDaysSuggested)
    .filter((value): value is number => value != null);

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  let deadlineMin: string | null = null;
  let deadlineMax: string | null = null;
  let deadlineSuggested: string | null = null;

  if (durationSuggestions.length > 0) {
    const minDays = Math.min(
      ...matchedLines
        .map((line) => line.durationDaysMin)
        .filter((value): value is number => value != null)
    );
    const maxDays = Math.max(
      ...matchedLines
        .map((line) => line.durationDaysMax)
        .filter((value): value is number => value != null)
    );
    const suggestedDays = Math.max(...durationSuggestions);

    deadlineMin = addDaysIso(today, minDays);
    deadlineMax = addDaysIso(today, maxDays);
    deadlineSuggested = addDaysIso(today, suggestedDays);
  }

  const intro =
    matchedLines.length > 0
      ? `"${projectTitle}" için ${historicalProjects.length} geçmiş projeden ${matchedLines.length} satır eşleşti. Fiyat ve süre bantları öneri niteliğindedir — siz kesinleştirirsiniz.`
      : `"${projectTitle}" için eşleşen geçmiş proje verisi bulunamadı. Tamamlanmış veya teklif gönderilmiş projelerden öğrenme başlar.`;

  return {
    intro,
    lines: lineEstimates,
    deadlineMin,
    deadlineMax,
    deadlineSuggested,
    historicalProjectCount: historicalProjects.length,
  };
}

export function enrichQuoteLinesWithEstimates(
  lines: QuoteLine[],
  records: HistoricalItemRecord[]
): QuoteLine[] {
  return lines.map((line) => {
    const estimate = buildQuoteLineEstimate(line, records);
    if (estimate.unitPriceSuggested == null) {
      return line;
    }

    return {
      ...line,
      unit_price: estimate.unitPriceSuggested,
    };
  });
}
