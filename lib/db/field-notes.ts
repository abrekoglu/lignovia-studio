import { createClient } from "@/lib/supabase/server";
import type { FieldNote } from "@/lib/types/database";

export async function listFieldNotesByProject(projectId: string): Promise<{
  data: FieldNote[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("field_notes")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as FieldNote[], error: null };
}
