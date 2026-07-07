"use server";

import { revalidatePath } from "next/cache";

import {
  createReminder,
  deleteReminder,
  markReminderDone,
  updateReminder,
  type ReminderWriteInput,
} from "@/lib/db/reminders";
import { REMINDER_TYPES, type ReminderType } from "@/lib/types/database";

export type ReminderActionResult = {
  error: string | null;
  reminderId?: string;
  projectId?: string;
};

function parseReminderInput(raw: ReminderWriteInput): {
  input: ReminderWriteInput | null;
  error: string | null;
} {
  const title = raw.title.trim();
  if (!title) {
    return { input: null, error: "Başlık gerekli." };
  }

  if (!REMINDER_TYPES.includes(raw.reminder_type)) {
    return { input: null, error: "Geçerli bir hatırlatma türü seçin." };
  }

  return {
    input: {
      title,
      description: raw.description?.trim() || null,
      reminder_type: raw.reminder_type as ReminderType,
      due_date: raw.due_date?.trim() || null,
      is_done: Boolean(raw.is_done),
    },
    error: null,
  };
}

function revalidateReminderPaths(projectId: string | null) {
  revalidatePath("/");
  revalidatePath("/reminders");
  if (projectId) {
    revalidatePath(`/projects/${projectId}`);
  }
}

export async function saveReminderAction(
  projectId: string,
  projectItemId: string | null,
  reminderId: string | null,
  raw: ReminderWriteInput
): Promise<ReminderActionResult> {
  const parsed = parseReminderInput(raw);
  if (parsed.error || !parsed.input) {
    return { error: parsed.error };
  }

  const result = reminderId
    ? await updateReminder(reminderId, parsed.input)
    : await createReminder(projectId, projectItemId, parsed.input);

  if (result.error || !result.data) {
    return { error: result.error ?? "Hatırlatma kaydedilemedi." };
  }

  revalidateReminderPaths(projectId);

  return {
    error: null,
    reminderId: result.data.id,
    projectId: result.data.project_id ?? projectId,
  };
}

export async function deleteReminderAction(
  projectId: string,
  reminderId: string
): Promise<ReminderActionResult> {
  const { error } = await deleteReminder(reminderId);

  if (error) {
    return { error };
  }

  revalidateReminderPaths(projectId);

  return { error: null, projectId };
}

export async function markReminderDoneAction(
  reminderId: string,
  projectId: string | null
): Promise<ReminderActionResult> {
  const result = await markReminderDone(reminderId);

  if (result.error || !result.data) {
    return { error: result.error ?? "Hatırlatma güncellenemedi." };
  }

  revalidateReminderPaths(projectId ?? result.data.project_id);

  return {
    error: null,
    reminderId: result.data.id,
    projectId: result.data.project_id ?? projectId ?? undefined,
  };
}
