"use server";

import { revalidatePath } from "next/cache";

import {
  createExternalStep,
  deleteExternalStep,
  getExternalStep,
  updateExternalStep,
  updateExternalStepStatus,
  type ExternalStepWriteInput,
} from "@/lib/db/external-steps";
import { getProjectItem } from "@/lib/db/project-items";
import { ensureExternalFollowUpReminder } from "@/lib/ops/follow-up-rules";
import {
  EXTERNAL_STEP_STATUSES,
  EXTERNAL_VENDOR_TYPES,
  type ExternalStepStatus,
} from "@/lib/types/database";

export type ExternalStepActionResult = {
  error: string | null;
  externalStepId?: string;
  projectId?: string;
};

function parseExternalStepInput(raw: ExternalStepWriteInput): {
  input: ExternalStepWriteInput | null;
  error: string | null;
} {
  if (!EXTERNAL_VENDOR_TYPES.includes(raw.vendor_type)) {
    return { input: null, error: "Geçersiz tedarikçi türü." };
  }

  if (!EXTERNAL_STEP_STATUSES.includes(raw.status)) {
    return { input: null, error: "Geçersiz durum." };
  }

  return {
    input: {
      vendor_type: raw.vendor_type,
      description: raw.description?.trim() || null,
      status: raw.status,
      notes: raw.notes?.trim() || null,
    },
    error: null,
  };
}

function revalidateExternalStepPaths(projectId: string) {
  revalidatePath("/");
  revalidatePath(`/projects/${projectId}`);
}

async function scheduleFollowUpForStep(
  stepId: string,
  projectId: string,
  projectItemId: string | null
): Promise<void> {
  const stepResult = await getExternalStep(stepId);
  if (!stepResult.data) {
    return;
  }

  let componentName: string | null = null;
  if (projectItemId) {
    const itemResult = await getProjectItem(projectItemId);
    componentName = itemResult.data?.name ?? null;
  }

  await ensureExternalFollowUpReminder(
    projectId,
    projectItemId,
    stepResult.data,
    componentName
  );
}

export async function saveExternalStepAction(
  projectId: string,
  projectItemId: string,
  externalStepId: string | null,
  raw: ExternalStepWriteInput
): Promise<ExternalStepActionResult> {
  const parsed = parseExternalStepInput(raw);
  if (parsed.error || !parsed.input) {
    return { error: parsed.error };
  }

  const result = externalStepId
    ? await updateExternalStep(externalStepId, parsed.input)
    : await createExternalStep(projectId, projectItemId, parsed.input);

  if (result.error || !result.data) {
    return { error: result.error ?? "Dış tedarik kaydedilemedi." };
  }

  await scheduleFollowUpForStep(result.data.id, projectId, projectItemId);

  revalidateExternalStepPaths(projectId);

  return {
    error: null,
    externalStepId: result.data.id,
    projectId: result.data.project_id,
  };
}

export async function deleteExternalStepAction(
  projectId: string,
  externalStepId: string
): Promise<ExternalStepActionResult> {
  const { error } = await deleteExternalStep(externalStepId);

  if (error) {
    return { error };
  }

  revalidateExternalStepPaths(projectId);

  return { error: null, projectId };
}

export async function updateExternalStepStatusAction(
  projectId: string,
  externalStepId: string,
  status: ExternalStepStatus
): Promise<ExternalStepActionResult> {
  if (!EXTERNAL_STEP_STATUSES.includes(status)) {
    return { error: "Geçersiz durum." };
  }

  const { data, error } = await updateExternalStepStatus(externalStepId, status);

  if (error || !data) {
    return { error: error ?? "Dış tedarik güncellenemedi." };
  }

  await scheduleFollowUpForStep(data.id, projectId, data.project_item_id);

  revalidateExternalStepPaths(projectId);

  return { error: null, projectId };
}
