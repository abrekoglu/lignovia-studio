"use server";

import { revalidatePath } from "next/cache";

import { generateStepSuggestions } from "@/lib/ai/step-suggestions";
import type { StepSuggestionItem, StepSuggestionResult } from "@/lib/ai/types";
import { bulkCreateProductionSteps } from "@/lib/db/production-steps";
import { tr } from "@/lib/i18n/tr";

export type GenerateStepSuggestionsActionResult = {
  error: string | null;
  suggestions?: StepSuggestionResult;
  usedAi?: boolean;
};

export type ApplyStepSuggestionsActionResult = {
  error: string | null;
  appliedCount: number;
};

function revalidateStepSuggestionPaths(projectId: string) {
  revalidatePath("/");
  revalidatePath("/queue");
  revalidatePath(`/projects/${projectId}`);
}

export async function generateStepSuggestionsAction(
  projectId: string,
  projectItemId: string
): Promise<GenerateStepSuggestionsActionResult> {
  const result = await generateStepSuggestions(projectId, projectItemId);

  if (result.error || !result.data) {
    return { error: result.error ?? tr.stepSuggestionGenerateError };
  }

  return {
    error: null,
    suggestions: result.data,
    usedAi: result.usedAi,
  };
}

export async function applyStepSuggestionsAction(
  projectId: string,
  projectItemId: string,
  items: StepSuggestionItem[]
): Promise<ApplyStepSuggestionsActionResult> {
  if (items.length === 0) {
    return { error: tr.stepSuggestionNoSelection, appliedCount: 0 };
  }

  const result = await bulkCreateProductionSteps(
    projectId,
    projectItemId,
    items.map((item) => ({
      name: item.name,
      notes: item.notes,
    }))
  );

  if (result.error || !result.data) {
    return {
      error: result.error ?? tr.stepSuggestionApplyError,
      appliedCount: 0,
    };
  }

  revalidateStepSuggestionPaths(projectId);

  return {
    error: null,
    appliedCount: result.data.length,
  };
}
