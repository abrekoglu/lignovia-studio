"use server";

import { revalidatePath } from "next/cache";

import {
  createMaterialItem,
  deleteMaterialItem,
  updateMaterialItem,
  type MaterialItemWriteInput,
} from "@/lib/db/material-items";

export type MaterialItemActionResult = {
  error: string | null;
  materialItemId?: string;
  projectId?: string;
};

function parseMaterialItemInput(raw: MaterialItemWriteInput): {
  input: MaterialItemWriteInput | null;
  error: string | null;
} {
  const name = raw.name.trim();
  if (!name) {
    return { input: null, error: "Malzeme adı gerekli." };
  }

  const quantity = Number(raw.quantity);
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return { input: null, error: "Geçerli bir miktar girin." };
  }

  const unit = raw.unit.trim();
  if (!unit) {
    return { input: null, error: "Birim gerekli." };
  }

  return {
    input: {
      name,
      quantity,
      unit,
      notes: raw.notes?.trim() || null,
    },
    error: null,
  };
}

export async function saveMaterialItemAction(
  projectId: string,
  projectItemId: string | null,
  materialItemId: string | null,
  raw: MaterialItemWriteInput
): Promise<MaterialItemActionResult> {
  const parsed = parseMaterialItemInput(raw);
  if (parsed.error || !parsed.input) {
    return { error: parsed.error };
  }

  const result = materialItemId
    ? await updateMaterialItem(materialItemId, parsed.input)
    : await createMaterialItem(projectId, projectItemId, parsed.input);

  if (result.error || !result.data) {
    return { error: result.error ?? "Malzeme kaydedilemedi." };
  }

  revalidatePath(`/projects/${projectId}`);

  return {
    error: null,
    materialItemId: result.data.id,
    projectId: result.data.project_id,
  };
}

export async function deleteMaterialItemAction(
  projectId: string,
  materialItemId: string
): Promise<MaterialItemActionResult> {
  const { error } = await deleteMaterialItem(materialItemId);

  if (error) {
    return { error };
  }

  revalidatePath(`/projects/${projectId}`);

  return { error: null, projectId };
}
