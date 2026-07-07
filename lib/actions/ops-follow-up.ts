"use server";

import { revalidatePath } from "next/cache";

import { updateExternalStepStatus } from "@/lib/db/external-steps";
import { findOpenReminderByDescription, markReminderDone, postponeReminder } from "@/lib/db/reminders";
import {
  externalStepReminderRef,
  FOLLOW_UP_DELAY_DAYS,
} from "@/lib/ops/follow-up-utils";

export type OpsFollowUpActionResult = {
  error: string | null;
  projectId?: string;
};

function revalidateOpsPaths(projectId: string) {
  revalidatePath("/");
  revalidatePath("/reminders");
  revalidatePath(`/projects/${projectId}`);
}

export async function markExternalReceivedAction(
  projectId: string,
  externalStepId: string
): Promise<OpsFollowUpActionResult> {
  const statusResult = await updateExternalStepStatus(externalStepId, "received");

  if (statusResult.error || !statusResult.data) {
    return { error: statusResult.error ?? "Dış tedarik güncellenemedi." };
  }

  const reminder = await findOpenReminderByDescription(
    externalStepReminderRef(externalStepId)
  );

  if (reminder.data) {
    await markReminderDone(reminder.data.id);
  }

  revalidateOpsPaths(projectId);

  return { error: null, projectId };
}

export async function postponeExternalFollowUpAction(
  projectId: string,
  externalStepId: string
): Promise<OpsFollowUpActionResult> {
  const reminder = await findOpenReminderByDescription(
    externalStepReminderRef(externalStepId)
  );

  if (reminder.error) {
    return { error: reminder.error };
  }

  if (!reminder.data) {
    return { error: "Takip hatırlatması bulunamadı." };
  }

  const result = await postponeReminder(reminder.data.id, FOLLOW_UP_DELAY_DAYS);

  if (result.error) {
    return { error: result.error };
  }

  revalidateOpsPaths(projectId);

  return { error: null, projectId };
}
