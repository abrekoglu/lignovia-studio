"use server";

import { revalidatePath } from "next/cache";

import {
  createProjectItem,
  deleteProjectItem,
  updateProjectItem,
  type ProjectItemWriteInput,
} from "@/lib/db/project-items";
import { PROJECT_STATUSES } from "@/lib/types/database";

export type ProjectItemActionResult = {
  error: string | null;
  projectItemId?: string;
  projectId?: string;
};

function parseProjectItemInput(raw: ProjectItemWriteInput): {
  input: ProjectItemWriteInput | null;
  error: string | null;
} {
  const name = raw.name.trim();
  if (!name) {
    return { input: null, error: "Bileşen adı gerekli." };
  }

  if (!PROJECT_STATUSES.includes(raw.status)) {
    return { input: null, error: "Geçersiz durum." };
  }

  return {
    input: {
      name,
      status: raw.status,
      description: raw.description?.trim() || null,
    },
    error: null,
  };
}

export async function saveProjectItemAction(
  projectId: string,
  projectItemId: string | null,
  raw: ProjectItemWriteInput
): Promise<ProjectItemActionResult> {
  const parsed = parseProjectItemInput(raw);
  if (parsed.error || !parsed.input) {
    return { error: parsed.error };
  }

  const result = projectItemId
    ? await updateProjectItem(projectItemId, parsed.input)
    : await createProjectItem(projectId, parsed.input);

  if (result.error || !result.data) {
    return { error: result.error ?? "Bileşen kaydedilemedi." };
  }

  revalidatePath(`/projects/${projectId}`);

  return {
    error: null,
    projectItemId: result.data.id,
    projectId: result.data.project_id,
  };
}

export async function deleteProjectItemAction(
  projectId: string,
  projectItemId: string
): Promise<ProjectItemActionResult> {
  const { error } = await deleteProjectItem(projectItemId);

  if (error) {
    return { error };
  }

  revalidatePath(`/projects/${projectId}`);

  return { error: null, projectId };
}
