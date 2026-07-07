import { listMaterialItemsByProject } from "@/lib/db/material-items";
import {
  createReminder,
  findOpenReminderByDescription,
  type ReminderWriteInput,
} from "@/lib/db/reminders";
import { todayDateString } from "@/lib/format/date";
import { tr } from "@/lib/i18n/tr";
import type { ExternalStep } from "@/lib/types/database";

import {
  buildFollowUpTitle,
  externalStepReminderRef,
  followUpDueDate,
  materialReminderRef,
  shouldScheduleFollowUp,
} from "./follow-up-utils";

async function ensureReminder(
  projectId: string,
  projectItemId: string | null,
  ref: string,
  input: Omit<ReminderWriteInput, "description" | "is_done">
): Promise<{ error: string | null }> {
  const existing = await findOpenReminderByDescription(ref);
  if (existing.error) {
    return { error: existing.error };
  }
  if (existing.data) {
    return { error: null };
  }

  const result = await createReminder(projectId, projectItemId, {
    ...input,
    description: ref,
    is_done: false,
  });

  return { error: result.error };
}

export async function ensureExternalFollowUpReminder(
  projectId: string,
  projectItemId: string | null,
  step: ExternalStep,
  componentName?: string | null
): Promise<{ error: string | null }> {
  if (!shouldScheduleFollowUp(step.status)) {
    return { error: null };
  }

  const vendorLabel = tr.externalVendorType[step.vendor_type];
  return ensureReminder(projectId, projectItemId, externalStepReminderRef(step.id), {
    title: buildFollowUpTitle(vendorLabel, componentName),
    reminder_type: "follow_up",
    due_date: followUpDueDate(),
  });
}

export async function ensureMaterialReminder(
  projectId: string,
  projectItemId: string,
  productionStepId: string,
  stepName: string,
  componentName?: string | null
): Promise<{ error: string | null }> {
  const materials = await listMaterialItemsByProject(projectId);
  if (materials.error) {
    return { error: materials.error };
  }

  const itemMaterials = (materials.data ?? []).filter(
    (item) => item.project_item_id === projectItemId
  );
  if (itemMaterials.length === 0) {
    return { error: null };
  }

  const part = componentName?.trim() ? `${componentName.trim()} — ` : "";
  return ensureReminder(
    projectId,
    projectItemId,
    materialReminderRef(projectItemId, productionStepId),
    {
      title: `${part}Malzeme al — ${stepName}`,
      reminder_type: "material",
      due_date: todayDateString(),
    }
  );
}
