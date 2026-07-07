import { createClient } from "@/lib/supabase/server";
import { addDays, todayDateString, toDateString } from "@/lib/format/date";
import type {
  ExternalStep,
  ProductionStep,
  ProjectItem,
  ProjectWithClient,
  ReminderWithProject,
} from "@/lib/types/database";

const IN_PROGRESS_STEP_LIMIT = 5;
const PENDING_EXTERNAL_LIMIT = 8;
const UPCOMING_DEADLINE_LIMIT = 8;
const OVERDUE_REMINDER_LIMIT = 8;
const UPCOMING_DEADLINE_DAYS = 7;

export type ProductionStepWithContext = ProductionStep & {
  project: { id: string; title: string };
  project_item: Pick<ProjectItem, "id" | "name"> | null;
};

export type ExternalStepWithContext = ExternalStep & {
  project: { id: string; title: string };
  project_item: Pick<ProjectItem, "id" | "name"> | null;
};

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

export async function listInProgressProductionSteps(): Promise<{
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
    .order("updated_at", { ascending: false })
    .limit(IN_PROGRESS_STEP_LIMIT);

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProductionStepWithContext[], error: null };
}

export async function listPendingExternalSteps(): Promise<{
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
    .order("updated_at", { ascending: false })
    .limit(PENDING_EXTERNAL_LIMIT);

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ExternalStepWithContext[], error: null };
}

export async function listUpcomingDeadlines(): Promise<{
  data: ProjectWithClient[] | null;
  error: string | null;
}> {
  const supabase = await createClient();
  const today = todayDateString();
  const end = toDateString(addDays(new Date(), UPCOMING_DEADLINE_DAYS));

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
    .gte("deadline", today)
    .lte("deadline", end)
    .order("deadline", { ascending: true })
    .order("priority", { ascending: false })
    .limit(UPCOMING_DEADLINE_LIMIT);

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProjectWithClient[], error: null };
}

export async function listOverdueReminders(): Promise<{
  data: ReminderWithProject[] | null;
  error: string | null;
}> {
  const supabase = await createClient();
  const today = todayDateString();

  const { data, error } = await supabase
    .from("reminders")
    .select(
      `
      *,
      project:projects (id, title)
    `
    )
    .eq("is_done", false)
    .not("due_date", "is", null)
    .lt("due_date", today);

  if (error) {
    return { data: null, error: error.message };
  }

  const sorted = sortUpcomingReminders(data as ReminderWithProject[]);

  return {
    data: sorted.slice(0, OVERDUE_REMINDER_LIMIT),
    error: null,
  };
}
