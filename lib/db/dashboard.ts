import { createClient } from "@/lib/supabase/server";
import type { ProjectWithClient, ReminderWithProject } from "@/lib/types/database";

const ACTIVE_PROJECT_LIMIT = 8;
const UPCOMING_REMINDER_LIMIT = 8;

function sortUpcomingReminders(reminders: ReminderWithProject[]): ReminderWithProject[] {
  return [...reminders].sort((a, b) => {
    if (a.due_date && b.due_date) {
      const dueCompare = a.due_date.localeCompare(b.due_date);
      if (dueCompare !== 0) {
        return dueCompare;
      }
    } else if (a.due_date) {
      return -1;
    } else if (b.due_date) {
      return 1;
    }

    if (a.sort_order !== b.sort_order) {
      return a.sort_order - b.sort_order;
    }

    return b.created_at.localeCompare(a.created_at);
  });
}

export async function listActiveProjects(): Promise<{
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
    .neq("status", "done")
    .order("deadline", { ascending: true, nullsFirst: false })
    .order("priority", { ascending: false })
    .limit(ACTIVE_PROJECT_LIMIT);

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProjectWithClient[], error: null };
}

export async function listUpcomingReminders(): Promise<{
  data: ReminderWithProject[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("reminders")
    .select(
      `
      *,
      project:projects (id, title)
    `
    )
    .eq("is_done", false);

  if (error) {
    return { data: null, error: error.message };
  }

  const sorted = sortUpcomingReminders(data as ReminderWithProject[]);

  return {
    data: sorted.slice(0, UPCOMING_REMINDER_LIMIT),
    error: null,
  };
}
