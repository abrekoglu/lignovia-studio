export const DAILY_PLAN_ACTION_TYPES = [
  "mark_external_received",
  "postpone_external_follow_up",
  "mark_reminder_done",
  "postpone_reminder",
  "info",
] as const;

export type DailyPlanActionType = (typeof DAILY_PLAN_ACTION_TYPES)[number];

export type DailyPlanRefs = {
  projectId?: string;
  externalStepId?: string;
  reminderId?: string;
  productionStepId?: string;
};

export type DailyPlanItem = {
  id: string;
  priority: number;
  summary: string;
  detail: string;
  actionType: DailyPlanActionType;
  actionable: boolean;
  actionLabel: string;
  refs: DailyPlanRefs;
};

export type DailyPlanResult = {
  intro: string;
  items: DailyPlanItem[];
};

export type LlmDailyPlanItem = {
  priority: number;
  summary: string;
  detail: string;
  actionType: DailyPlanActionType;
  projectId?: string;
  externalStepId?: string;
  reminderId?: string;
  productionStepId?: string;
};

export type LlmDailyPlanResponse = {
  intro: string;
  items: LlmDailyPlanItem[];
};
