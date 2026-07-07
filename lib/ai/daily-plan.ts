import { chatCompletion, isAiConfigured } from "@/lib/ai/client";
import {
  collectDailyPlanContext,
  serializeDailyPlanContext,
  type DailyPlanContext,
} from "@/lib/ai/daily-plan-context";
import {
  DAILY_PLAN_ACTION_TYPES,
  type DailyPlanActionType,
  type DailyPlanItem,
  type DailyPlanResult,
  type LlmDailyPlanResponse,
} from "@/lib/ai/types";
import { tr } from "@/lib/i18n/tr";
import { FOLLOW_UP_DELAY_DAYS } from "@/lib/ops/follow-up-utils";

function createItemId(): string {
  return crypto.randomUUID();
}

function actionLabel(actionType: DailyPlanActionType): string {
  switch (actionType) {
    case "mark_external_received":
      return tr.dailyPlanActionMarkReceived;
    case "postpone_external_follow_up":
      return tr.dailyPlanActionPostponeFollowUp;
    case "mark_reminder_done":
      return tr.dailyPlanActionMarkReminderDone;
    case "postpone_reminder":
      return tr.dailyPlanActionPostponeReminder;
    case "info":
      return tr.dailyPlanActionInfo;
  }
}

function isActionable(actionType: DailyPlanActionType): boolean {
  return actionType !== "info";
}

function validateRefs(
  item: LlmDailyPlanResponse["items"][number],
  context: DailyPlanContext
): boolean {
  if (!DAILY_PLAN_ACTION_TYPES.includes(item.actionType)) {
    return false;
  }

  if (item.actionType === "info") {
    return true;
  }

  if (
    item.actionType === "mark_external_received" ||
    item.actionType === "postpone_external_follow_up"
  ) {
    if (!item.externalStepId || !item.projectId) {
      return false;
    }
    return context.externalSteps.some(
      (step) =>
        step.id === item.externalStepId && step.project_id === item.projectId
    );
  }

  if (
    item.actionType === "mark_reminder_done" ||
    item.actionType === "postpone_reminder"
  ) {
    if (!item.reminderId) {
      return false;
    }
    return context.overdueReminders.some((r) => r.id === item.reminderId);
  }

  return false;
}

function normalizeItems(
  raw: LlmDailyPlanResponse,
  context: DailyPlanContext
): DailyPlanItem[] {
  const valid = raw.items
    .filter((item) => validateRefs(item, context))
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 5);

  return valid.map((item) => ({
    id: createItemId(),
    priority: item.priority,
    summary: item.summary.trim(),
    detail: item.detail.trim(),
    actionType: item.actionType,
    actionable: isActionable(item.actionType),
    actionLabel: actionLabel(item.actionType),
    refs: {
      projectId: item.projectId,
      externalStepId: item.externalStepId,
      reminderId: item.reminderId,
      productionStepId: item.productionStepId,
    },
  }));
}

function buildHeuristicPlan(context: DailyPlanContext): DailyPlanResult {
  const items: DailyPlanItem[] = [];
  let priority = 1;

  for (const reminder of context.overdueReminders.slice(0, 2)) {
    const isFollowUp = reminder.reminder_type === "follow_up";
    items.push({
      id: createItemId(),
      priority: priority++,
      summary: reminder.title,
      detail: reminder.due_date
        ? `${reminder.due_date} tarihinden beri gecikmiş.`
        : "Gecikmiş hatırlatma.",
      actionType: isFollowUp ? "postpone_reminder" : "mark_reminder_done",
      actionable: true,
      actionLabel: actionLabel(
        isFollowUp ? "postpone_reminder" : "mark_reminder_done"
      ),
      refs: {
        projectId: reminder.project_id ?? undefined,
        reminderId: reminder.id,
      },
    });
  }

  for (const step of context.externalSteps.slice(0, 2)) {
    const vendor = tr.externalVendorType[step.vendor_type];
    const component = step.project_item?.name ?? step.project.title;
    items.push({
      id: createItemId(),
      priority: priority++,
      summary: `${vendor} takibi — ${component}`,
      detail: step.description?.trim() || "Dış tedarikte bekleyen kayıt.",
      actionType: "postpone_external_follow_up",
      actionable: true,
      actionLabel: actionLabel("postpone_external_follow_up"),
      refs: {
        projectId: step.project_id,
        externalStepId: step.id,
      },
    });
  }

  if (context.materials.length > 0 && items.length < 5) {
    const top = context.materials.slice(0, 3);
    const list = top.map((m) => `${m.name} (${m.quantity} ${m.unit})`).join(", ");
    items.push({
      id: createItemId(),
      priority: priority++,
      summary: tr.dailyPlanHeuristicShopping,
      detail: list,
      actionType: "info",
      actionable: false,
      actionLabel: actionLabel("info"),
      refs: {},
    });
  }

  if (context.workshopSteps.length > 0 && items.length < 5) {
    const step = context.workshopSteps[0];
    const component = step.project_item?.name ?? step.project.title;
    items.push({
      id: createItemId(),
      priority: priority++,
      summary: `${step.name} — ${component}`,
      detail: tr.dailyPlanHeuristicWorkshop,
      actionType: "info",
      actionable: false,
      actionLabel: actionLabel("info"),
      refs: {
        projectId: step.project_id,
        productionStepId: step.id,
      },
    });
  }

  const intro =
    items.length === 0
      ? tr.dailyPlanEmptyIntro
      : tr.dailyPlanHeuristicIntro(items.length);

  return { intro, items: items.slice(0, 5) };
}

async function generateWithLlm(context: DailyPlanContext): Promise<{
  data: DailyPlanResult | null;
  error: string | null;
}> {
  const contextJson = serializeDailyPlanContext(context);

  const system = `Sen Lignovia adlı bir CNC atölyesinin operasyon asistanısın.
Kullanıcıya bugün için 3-5 maddelik öncelik listesi üret.
Yanıt Türkçe olmalı; atölye dili kullan (bileşen, atölye işi, dış tedarik).

actionType değerleri:
- mark_external_received: dış tedarik alındı olarak işaretlenecek
- postpone_external_follow_up: dış tedarik takibi ${FOLLOW_UP_DELAY_DAYS} gün ertelenecek
- mark_reminder_done: hatırlatma tamamlandı işaretlenecek
- postpone_reminder: hatırlatma ${FOLLOW_UP_DELAY_DAYS} gün ertelenecek
- info: sadece bilgi (atölye işine odaklan, malzeme al, tedarikçi ara) — DB güncellemesi yok

Kurallar:
- Yalnızca verilen bağlamdaki gerçek id'leri kullan
- En fazla 5 madde
- priority 1 en yüksek öncelik
- Geciken hatırlatmalar ve uzun süredir bekleyen dış tedarik öncelikli
- JSON şeması: { "intro": string, "items": [{ "priority", "summary", "detail", "actionType", "projectId?", "externalStepId?", "reminderId?", "productionStepId?" }] }`;

  const user = `Bugünün operasyon bağlamı:\n${contextJson}`;

  const result = await chatCompletion({ system, user, jsonMode: true });

  if (result.error) {
    return { data: null, error: result.error };
  }

  if (!result.content) {
    return { data: null, error: tr.dailyPlanGenerateError };
  }

  try {
    const parsed = JSON.parse(result.content) as LlmDailyPlanResponse;

    if (!parsed.intro || !Array.isArray(parsed.items)) {
      return { data: null, error: tr.dailyPlanGenerateError };
    }

    const items = normalizeItems(parsed, context);

    if (items.length === 0) {
      return { data: buildHeuristicPlan(context), error: null };
    }

    return {
      data: {
        intro: parsed.intro.trim(),
        items,
      },
      error: null,
    };
  } catch {
    return { data: null, error: tr.dailyPlanGenerateError };
  }
}

export async function generateDailyPlan(): Promise<{
  data: DailyPlanResult | null;
  error: string | null;
  usedAi: boolean;
}> {
  const contextResult = await collectDailyPlanContext();

  if (contextResult.error || !contextResult.data) {
    return {
      data: null,
      error: contextResult.error ?? tr.dailyPlanGenerateError,
      usedAi: false,
    };
  }

  const context = contextResult.data;

  if (isAiConfigured()) {
    const llmResult = await generateWithLlm(context);

    if (llmResult.data) {
      return { data: llmResult.data, error: null, usedAi: true };
    }
  }

  return {
    data: buildHeuristicPlan(context),
    error: null,
    usedAi: false,
  };
}
