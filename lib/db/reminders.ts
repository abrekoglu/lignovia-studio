import { addDays, toDateString } from "@/lib/format/date";
import { createClient } from "@/lib/supabase/server";
import type {
  Reminder,
  ReminderType,
  ReminderWithProject,
} from "@/lib/types/database";

export type ReminderWriteInput = {
  title: string;
  description: string | null;
  reminder_type: ReminderType;
  due_date: string | null;
  is_done: boolean;
};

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

async function nextSortOrder(
  projectId: string,
  projectItemId: string | null
): Promise<{ sort_order: number; error: string | null }> {
  const supabase = await createClient();

  let query = supabase
    .from("reminders")
    .select("sort_order")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: false })
    .limit(1);

  if (projectItemId) {
    query = query.eq("project_item_id", projectItemId);
  } else {
    query = query.is("project_item_id", null);
  }

  const { data: lastItem, error } = await query.maybeSingle();

  if (error) {
    return { sort_order: 0, error: error.message };
  }

  return { sort_order: (lastItem?.sort_order ?? -1) + 1, error: null };
}

export async function createReminder(
  projectId: string,
  projectItemId: string | null,
  input: ReminderWriteInput
): Promise<{
  data: Reminder | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { sort_order, error: sortError } = await nextSortOrder(
    projectId,
    projectItemId
  );

  if (sortError) {
    return { data: null, error: sortError };
  }

  const { data, error } = await supabase
    .from("reminders")
    .insert({
      project_id: projectId,
      project_item_id: projectItemId,
      title: input.title,
      description: input.description,
      reminder_type: input.reminder_type,
      due_date: input.due_date,
      is_done: input.is_done,
      sort_order,
    })
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Reminder, error: null };
}

export async function updateReminder(
  id: string,
  input: ReminderWriteInput
): Promise<{
  data: Reminder | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("reminders")
    .update({
      title: input.title,
      description: input.description,
      reminder_type: input.reminder_type,
      due_date: input.due_date,
      is_done: input.is_done,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Reminder, error: null };
}

export async function markReminderDone(id: string): Promise<{
  data: Reminder | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("reminders")
    .update({ is_done: true })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Reminder, error: null };
}

export async function deleteReminder(id: string): Promise<{ error: string | null }> {
  const supabase = await createClient();

  const { error } = await supabase.from("reminders").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}

export async function findOpenReminderByDescription(description: string): Promise<{
  data: Reminder | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("reminders")
    .select("*")
    .eq("description", description)
    .eq("is_done", false)
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Reminder | null, error: null };
}

export async function postponeReminder(
  id: string,
  days: number
): Promise<{
  data: Reminder | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data: current, error: fetchError } = await supabase
    .from("reminders")
    .select("due_date")
    .eq("id", id)
    .single();

  if (fetchError) {
    return { data: null, error: fetchError.message };
  }

  const baseDate = current.due_date ? new Date(current.due_date) : new Date();
  const nextDue = toDateString(addDays(baseDate, days));

  const { data, error } = await supabase
    .from("reminders")
    .update({ due_date: nextDue })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Reminder, error: null };
}
