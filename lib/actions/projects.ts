"use server";

import { revalidatePath } from "next/cache";

import {
  createProject,
  deleteProject,
  updateProject,
  type ProjectWriteInput,
} from "@/lib/db/projects";
import {
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
} from "@/lib/types/database";

export type ProjectActionResult = {
  error: string | null;
  projectId?: string;
};

function parseProjectInput(raw: ProjectWriteInput): {
  input: ProjectWriteInput | null;
  error: string | null;
} {
  const title = raw.title.trim();
  if (!title) {
    return { input: null, error: "Proje başlığı gerekli." };
  }

  if (!raw.client_id) {
    return { input: null, error: "Müşteri seçimi gerekli." };
  }

  if (!PROJECT_STATUSES.includes(raw.status)) {
    return { input: null, error: "Geçersiz durum." };
  }

  if (!PROJECT_PRIORITIES.includes(raw.priority)) {
    return { input: null, error: "Geçersiz öncelik." };
  }

  return {
    input: {
      client_id: raw.client_id,
      title,
      status: raw.status,
      priority: raw.priority,
      description: raw.description?.trim() || null,
      ...(raw.deadline !== undefined ? { deadline: raw.deadline || null } : {}),
      ...(raw.quoted_price !== undefined ? { quoted_price: raw.quoted_price } : {}),
    },
    error: null,
  };
}

export async function saveProjectAction(
  projectId: string | null,
  raw: ProjectWriteInput
): Promise<ProjectActionResult> {
  const parsed = parseProjectInput(raw);
  if (parsed.error || !parsed.input) {
    return { error: parsed.error };
  }

  const result = projectId
    ? await updateProject(projectId, parsed.input)
    : await createProject(parsed.input);

  if (result.error || !result.data) {
    return { error: result.error ?? "Proje kaydedilemedi." };
  }

  revalidatePath("/projects");
  revalidatePath(`/projects/${result.data.id}`);

  return { error: null, projectId: result.data.id };
}

export async function deleteProjectAction(
  projectId: string
): Promise<ProjectActionResult> {
  const { error } = await deleteProject(projectId);

  if (error) {
    return { error };
  }

  revalidatePath("/projects");

  return { error: null };
}
