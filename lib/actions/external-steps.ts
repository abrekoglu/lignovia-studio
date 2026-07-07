"use server";

import { revalidatePath } from "next/cache";

import {
  createExternalStep,
  deleteExternalStep,
  updateExternalStep,
  updateExternalStepStatus,
  type ExternalStepWriteInput,
} from "@/lib/db/external-steps";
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

  revalidatePath(`/projects/${projectId}`);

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

  revalidatePath(`/projects/${projectId}`);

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

  const { error } = await updateExternalStepStatus(externalStepId, status);

  if (error) {
    return { error };
  }

  revalidatePath(`/projects/${projectId}`);

  return { error: null, projectId };
}
