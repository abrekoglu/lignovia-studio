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

export type StepSuggestionItem = {
  id: string;
  name: string;
  notes: string | null;
  reason: string;
};

export type StepSuggestionResult = {
  intro: string;
  items: StepSuggestionItem[];
};

export type LlmStepSuggestionStep = {
  name: string;
  notes?: string | null;
  reason: string;
};

export type LlmStepSuggestionResponse = {
  intro: string;
  steps: LlmStepSuggestionStep[];
};

export type ComponentSuggestionItem = {
  id: string;
  name: string;
  description: string | null;
  reason: string;
};

export type ComponentSuggestionResult = {
  intro: string;
  items: ComponentSuggestionItem[];
};

export type LlmComponentSuggestionComponent = {
  name: string;
  description?: string | null;
  reason: string;
};

export type LlmComponentSuggestionResponse = {
  intro: string;
  components: LlmComponentSuggestionComponent[];
};
