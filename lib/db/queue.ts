import { createClient } from "@/lib/supabase/server";
import type {
  ExternalStepWithContext,
  ProductionStepWithContext,
} from "@/lib/db/dashboard";

export type { ExternalStepWithContext, ProductionStepWithContext };

export async function listWorkshopQueue(): Promise<{
  data: ProductionStepWithContext[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("production_steps")
    .select(
      `
      *,
      project:projects (id, title),
      project_item:project_items (id, name)
    `
    )
    .eq("status", "in_progress")
    .order("updated_at", { ascending: false });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProductionStepWithContext[], error: null };
}

export async function listExternalSupplyQueue(): Promise<{
  data: ExternalStepWithContext[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("external_steps")
    .select(
      `
      *,
      project:projects (id, title),
      project_item:project_items (id, name)
    `
    )
    .in("status", ["sent", "in_progress"])
    .order("updated_at", { ascending: false });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ExternalStepWithContext[], error: null };
}
