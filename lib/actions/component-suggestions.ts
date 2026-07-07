"use server";

import { revalidatePath } from "next/cache";

import { generateComponentSuggestions } from "@/lib/ai/component-suggestions";
import type {
  ComponentSuggestionItem,
  ComponentSuggestionResult,
} from "@/lib/ai/types";
import { bulkCreateProjectItems } from "@/lib/db/project-items";
import { getProject, updateProjectSpec } from "@/lib/db/projects";
import { tr } from "@/lib/i18n/tr";

export type GenerateComponentSuggestionsActionResult = {
  error: string | null;
  suggestions?: ComponentSuggestionResult;
  usedAi?: boolean;
};

export type ApplyComponentSuggestionsActionResult = {
  error: string | null;
  appliedCount: number;
};

function revalidateComponentSuggestionPaths(projectId: string) {
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
}

export async function generateComponentSuggestionsAction(
  projectId: string
): Promise<GenerateComponentSuggestionsActionResult> {
  const result = await generateComponentSuggestions(projectId);

  if (result.error || !result.data) {
    return { error: result.error ?? tr.componentSuggestionGenerateError };
  }

  return {
    error: null,
    suggestions: result.data,
    usedAi: result.usedAi,
  };
}

export async function applyComponentSuggestionsAction(
  projectId: string,
  items: ComponentSuggestionItem[]
): Promise<ApplyComponentSuggestionsActionResult> {
  if (items.length === 0) {
    return { error: tr.componentSuggestionNoSelection, appliedCount: 0 };
  }

  const projectResult = await getProject(projectId);

  if (projectResult.error || !projectResult.data) {
    return {
      error: projectResult.error ?? tr.componentSuggestionApplyError,
      appliedCount: 0,
    };
  }

  const bulkResult = await bulkCreateProjectItems(
    projectId,
    items.map((item) => ({
      name: item.name,
      description: item.description,
    })),
    projectResult.data.status
  );

  if (bulkResult.error || !bulkResult.data) {
    return {
      error: bulkResult.error ?? tr.componentSuggestionApplyError,
      appliedCount: 0,
    };
  }

  const specResult = await updateProjectSpec(projectId, { phase: "planning" });

  if (specResult.error) {
    return { error: specResult.error, appliedCount: 0 };
  }

  revalidateComponentSuggestionPaths(projectId);

  return {
    error: null,
    appliedCount: bulkResult.data.length,
  };
}
