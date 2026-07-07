"use server";

import { revalidatePath } from "next/cache";

import {
  createProductionStep,
  deleteProductionStep,
  updateProductionStep,
  type ProductionStepWriteInput,
} from "@/lib/db/production-steps";
import { STEP_STATUSES } from "@/lib/types/database";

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
    return { error: result.error ?? "Üretim adımı kaydedilemedi." };
  }

  revalidatePath(`/projects/${projectId}`);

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

  revalidatePath(`/projects/${projectId}`);

  return { error: null, projectId };
}
