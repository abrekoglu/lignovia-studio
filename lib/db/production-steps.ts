import { createClient } from "@/lib/supabase/server";
import type { ProductionStep } from "@/lib/types/database";

export async function listProductionStepsByProject(projectId: string): Promise<{
  data: ProductionStep[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("production_steps")
    .select("*")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: true });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProductionStep[], error: null };
}
