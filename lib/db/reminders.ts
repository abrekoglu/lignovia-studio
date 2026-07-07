import { createClient } from "@/lib/supabase/server";
import type { Reminder, ReminderWithProject } from "@/lib/types/database";

function sortReminders<T extends Reminder>(reminders: T[]): T[] {
  return [...reminders].sort((a, b) => {
    if (a.is_done !== b.is_done) {
      return Number(a.is_done) - Number(b.is_done);
    }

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

export async function listReminders(): Promise<{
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
    );

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: sortReminders(data as ReminderWithProject[]), error: null };
}

export async function listRemindersByProject(projectId: string): Promise<{
  data: Reminder[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("reminders")
    .select("*")
    .eq("project_id", projectId);

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: sortReminders(data as Reminder[]), error: null };
}
