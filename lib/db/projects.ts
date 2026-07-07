import { createClient } from "@/lib/supabase/server";
import type { ProjectWithClient, ProjectWithItems } from "@/lib/types/database";

export async function listProjects(): Promise<{
  data: ProjectWithClient[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("projects")
    .select(
      `
      *,
      client:clients (*)
    `
    )
    .order("updated_at", { ascending: false });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProjectWithClient[], error: null };
}

export async function getProject(id: string): Promise<{
  data: ProjectWithItems | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("projects")
    .select(
      `
      *,
      client:clients (*),
      project_items (*)
    `
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message };
  }

  if (!data) {
    return { data: null, error: null };
  }

  const project = data as ProjectWithItems;
  project.project_items.sort((a, b) => a.sort_order - b.sort_order);

  return { data: project, error: null };
}
