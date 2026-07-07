"use server";

import { revalidatePath } from "next/cache";

import { getProjectItem } from "@/lib/db/project-items";
import {
  createProductionStep,
  deleteProductionStep,
  updateProductionStep,
  updateProductionStepStatus,
  type ProductionStepWriteInput,
} from "@/lib/db/production-steps";
import { ensureMaterialReminder } from "@/lib/ops/follow-up-rules";
import { STEP_STATUSES, type StepStatus } from "@/lib/types/database";

export type ProductionStepActionResult = {
  error: string | null;
  productionStepId?: string;
  projectId?: string;
};

function parseProductionStepInput(raw: ProductionStepWriteInput): {
  input: ProductionStepWriteInput | null;
  error: string | null;
} {
  const name = raw.name.trim();
  if (!name) {
    return { input: null, error: "Adım adı gerekli." };
  }

  if (!STEP_STATUSES.includes(raw.status)) {
    return { input: null, error: "Geçersiz durum." };
  }

  return {
    input: {
      name,
      status: raw.status,
      notes: raw.notes?.trim() || null,
    },
    error: null,
  };
}

function revalidateProductionStepPaths(projectId: string) {
  revalidatePath("/");
  revalidatePath(`/projects/${projectId}`);
}

async function scheduleMaterialIfInProgress(
  projectId: string,
  projectItemId: string,
  stepId: string,
  stepName: string,
  status: StepStatus
): Promise<void> {
  if (status !== "in_progress") {
    return;
  }

  const itemResult = await getProjectItem(projectItemId);
  await ensureMaterialReminder(
    projectId,
    projectItemId,
    stepId,
    stepName,
    itemResult.data?.name ?? null
  );
}

export async function saveProductionStepAction(
  projectId: string,
  projectItemId: string,
  productionStepId: string | null,
  raw: ProductionStepWriteInput
): Promise<ProductionStepActionResult> {
  const parsed = parseProductionStepInput(raw);
  if (parsed.error || !parsed.input) {
    return { error: parsed.error };
  }

  const result = productionStepId
    ? await updateProductionStep(productionStepId, parsed.input)
    : await createProductionStep(projectId, projectItemId, parsed.input);

  if (result.error || !result.data) {
    return { error: result.error ?? "Atölye işi kaydedilemedi." };
  }

  await scheduleMaterialIfInProgress(
    projectId,
    projectItemId,
    result.data.id,
    result.data.name,
    result.data.status
  );

  revalidateProductionStepPaths(projectId);

  return {
    error: null,
    productionStepId: result.data.id,
    projectId: result.data.project_id,
  };
}

export async function deleteProductionStepAction(
  projectId: string,
  productionStepId: string
): Promise<ProductionStepActionResult> {
  const { error } = await deleteProductionStep(productionStepId);

  if (error) {
    return { error };
  }

  revalidateProductionStepPaths(projectId);

  return { error: null, projectId };
}

export async function updateProductionStepStatusAction(
  projectId: string,
  productionStepId: string,
  status: StepStatus
): Promise<ProductionStepActionResult> {
  if (!STEP_STATUSES.includes(status)) {
    return { error: "Geçersiz durum." };
  }

  const { data, error } = await updateProductionStepStatus(productionStepId, status);

  if (error || !data) {
    return { error: error ?? "Atölye işi güncellenemedi." };
  }

  if (data.project_item_id) {
    await scheduleMaterialIfInProgress(
      projectId,
      data.project_item_id,
      data.id,
      data.name,
      data.status
    );
  }

  revalidateProductionStepPaths(projectId);

  return { error: null, projectId };
}
