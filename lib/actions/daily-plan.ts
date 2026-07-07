"use server";

import { revalidatePath } from "next/cache";

import { generateDailyPlan } from "@/lib/ai/daily-plan";
import type { DailyPlanItem, DailyPlanResult } from "@/lib/ai/types";
import {
  markExternalReceivedAction,
  postponeExternalFollowUpAction,
} from "@/lib/actions/ops-follow-up";
import { markReminderDoneAction } from "@/lib/actions/reminders";
import { postponeReminder } from "@/lib/db/reminders";
import { FOLLOW_UP_DELAY_DAYS } from "@/lib/ops/follow-up-utils";
import { tr } from "@/lib/i18n/tr";

export type GenerateDailyPlanActionResult = {
  error: string | null;
  plan?: DailyPlanResult;
  usedAi?: boolean;
};

export type ApplyDailyPlanActionResult = {
  error: string | null;
  appliedCount: number;
  failedCount: number;
};

function revalidateDailyPlanPaths() {
  revalidatePath("/");
  revalidatePath("/queue");
  revalidatePath("/reminders");
  revalidatePath("/shopping");
}

export async function generateDailyPlanAction(): Promise<GenerateDailyPlanActionResult> {
  const result = await generateDailyPlan();

  if (result.error || !result.data) {
    return { error: result.error ?? tr.dailyPlanGenerateError };
  }

  return {
    error: null,
    plan: result.data,
    usedAi: result.usedAi,
  };
}

async function applyPlanItem(item: DailyPlanItem): Promise<string | null> {
  const { actionType, refs } = item;

  switch (actionType) {
    case "mark_external_received": {
      if (!refs.projectId || !refs.externalStepId) {
        return tr.dailyPlanApplyInvalid;
      }
      const result = await markExternalReceivedAction(
        refs.projectId,
        refs.externalStepId
      );
      return result.error;
    }
    case "postpone_external_follow_up": {
      if (!refs.projectId || !refs.externalStepId) {
        return tr.dailyPlanApplyInvalid;
      }
      const result = await postponeExternalFollowUpAction(
        refs.projectId,
        refs.externalStepId
      );
      return result.error;
    }
    case "mark_reminder_done": {
      if (!refs.reminderId) {
        return tr.dailyPlanApplyInvalid;
      }
      const result = await markReminderDoneAction(
        refs.reminderId,
        refs.projectId ?? null
      );
      return result.error;
    }
    case "postpone_reminder": {
      if (!refs.reminderId) {
        return tr.dailyPlanApplyInvalid;
      }
      const result = await postponeReminder(
        refs.reminderId,
        FOLLOW_UP_DELAY_DAYS
      );
      return result.error;
    }
    case "info":
      return null;
    default:
      return tr.dailyPlanApplyInvalid;
  }
}

export async function applyDailyPlanActionsAction(
  items: DailyPlanItem[]
): Promise<ApplyDailyPlanActionResult> {
  const actionable = items.filter((item) => item.actionable);

  if (actionable.length === 0) {
    return { error: null, appliedCount: 0, failedCount: 0 };
  }

  let appliedCount = 0;
  let failedCount = 0;

  for (const item of actionable) {
    const error = await applyPlanItem(item);
    if (error) {
      failedCount += 1;
    } else {
      appliedCount += 1;
    }
  }

  revalidateDailyPlanPaths();

  if (failedCount > 0 && appliedCount === 0) {
    return {
      error: tr.dailyPlanApplyError,
      appliedCount,
      failedCount,
    };
  }

  return { error: null, appliedCount, failedCount };
}
