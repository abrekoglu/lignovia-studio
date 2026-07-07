import { createClient } from "@/lib/supabase/server";
import type { ExternalStep } from "@/lib/types/database";

export async function listExternalStepsByProject(projectId: string): Promise<{
  data: ExternalStep[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("external_steps")
    .select("*")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: true });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ExternalStep[], error: null };
}
