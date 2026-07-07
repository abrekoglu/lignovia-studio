import { createClient } from "@/lib/supabase/server";
import type { ProjectWithClient } from "@/lib/types/database";

export async function listProjectsByDeadlineRange(
  start: string,
  end: string
): Promise<{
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
    .not("deadline", "is", null)
    .neq("status", "done")
    .gte("deadline", start)
    .lte("deadline", end)
    .order("deadline", { ascending: true })
    .order("priority", { ascending: false });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProjectWithClient[], error: null };
}
