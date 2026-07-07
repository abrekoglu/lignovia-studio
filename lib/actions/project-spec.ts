"use server";

import { revalidatePath } from "next/cache";

import { getProject, updateProjectSpec } from "@/lib/db/projects";
import { tr } from "@/lib/i18n/tr";
import { isPlanApproved } from "@/lib/types/project-spec";

export type ProjectSpecActionResult = {
  error: string | null;
  projectId?: string;
};

function revalidateProjectSpecPaths(projectId: string) {
  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
}

export async function startPlanningAction(
  projectId: string
): Promise<ProjectSpecActionResult> {
  const projectResult = await getProject(projectId);

  if (projectResult.error || !projectResult.data) {
    return { error: projectResult.error ?? tr.planningStartError };
  }

  const result = await updateProjectSpec(projectId, { phase: "planning" });

  if (result.error || !result.data) {
    return { error: result.error ?? tr.planningStartError };
  }

  revalidateProjectSpecPaths(projectId);

  return { error: null, projectId };
}

export async function approvePlanAction(
  projectId: string
): Promise<ProjectSpecActionResult> {
  const projectResult = await getProject(projectId);

  if (projectResult.error || !projectResult.data) {
    return { error: projectResult.error ?? tr.planApproveError };
  }

  if (projectResult.data.project_items.length === 0) {
    return { error: tr.planApproveNoComponents };
  }

  if (isPlanApproved(projectResult.data.spec, projectResult.data.status)) {
    return { error: null, projectId };
  }

  const result = await updateProjectSpec(projectId, {
    phase: "planning",
    plan_status: "approved",
    plan_approved_at: new Date().toISOString(),
  });

  if (result.error || !result.data) {
    return { error: result.error ?? tr.planApproveError };
  }

  revalidateProjectSpecPaths(projectId);

  return { error: null, projectId };
}
