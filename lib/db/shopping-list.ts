import { createClient } from "@/lib/supabase/server";
import type { MaterialItem } from "@/lib/types/database";

export type AggregatedMaterial = {
  name: string;
  unit: string;
  quantity: number;
  projectTitles: string[];
};

type MaterialWithProject = MaterialItem & {
  project: { title: string };
};

const SHOPPING_LIST_LIMIT = 50;

function aggregateKey(name: string, unit: string): string {
  return `${name.trim().toLowerCase()}|${unit.trim().toLowerCase()}`;
}

export async function listAggregatedShoppingMaterials(limit = SHOPPING_LIST_LIMIT): Promise<{
  data: AggregatedMaterial[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("material_items")
    .select(
      `
      *,
      project:projects!inner (title, status)
    `
    )
    .neq("project.status", "done");

  if (error) {
    return { data: null, error: error.message };
  }

  const grouped = new Map<string, AggregatedMaterial>();

  for (const row of data as (MaterialWithProject & { project: { title: string; status: string } })[]) {
    const key = aggregateKey(row.name, row.unit);
    const existing = grouped.get(key);

    if (existing) {
      existing.quantity += row.quantity;
      if (!existing.projectTitles.includes(row.project.title)) {
        existing.projectTitles.push(row.project.title);
      }
      continue;
    }

    grouped.set(key, {
      name: row.name.trim(),
      unit: row.unit.trim(),
      quantity: row.quantity,
      projectTitles: [row.project.title],
    });
  }

  const sorted = [...grouped.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "tr")
  );

  return { data: sorted.slice(0, limit), error: null };
}
