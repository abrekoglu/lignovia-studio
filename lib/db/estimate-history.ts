import { createClient } from "@/lib/supabase/server";

import type { HistoricalProjectRow } from "@/lib/estimate/quote-estimates";

const HISTORICAL_STATUSES = [
  "quoted",
  "active",
  "external",
  "finishing",
  "done",
] as const;

export async function listHistoricalProjectsForEstimates(
  excludeProjectId: string
): Promise<{
  data: HistoricalProjectRow[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("projects")
    .select(
      `
      id,
      title,
      status,
      created_at,
      deadline,
      quoted_price,
      spec,
      project_items (id, name)
    `
    )
    .neq("id", excludeProjectId)
    .in("status", [...HISTORICAL_STATUSES])
    .order("updated_at", { ascending: false })
    .limit(50);

  if (error) {
    return { data: null, error: error.message };
  }

  const rows = (data ?? []).filter((project) => {
    const quotedPrice =
      typeof project.quoted_price === "number" ? project.quoted_price : null;
    const spec =
      project.spec && typeof project.spec === "object" && !Array.isArray(project.spec)
        ? (project.spec as Record<string, unknown>)
        : {};
    const quote =
      spec.quote && typeof spec.quote === "object" && !Array.isArray(spec.quote)
        ? (spec.quote as Record<string, unknown>)
        : {};
    const lines = Array.isArray(quote.lines) ? quote.lines : [];

    return quotedPrice != null || lines.length > 0;
  });

  return {
    data: rows as HistoricalProjectRow[],
    error: null,
  };
}
