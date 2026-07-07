import { createClient } from "@/lib/supabase/server";
import type { MaterialItem } from "@/lib/types/database";

export async function listMaterialItemsByProject(projectId: string): Promise<{
  data: MaterialItem[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("material_items")
    .select("*")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: true });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as MaterialItem[], error: null };
}
