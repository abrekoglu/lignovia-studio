import { addDays, toDateString } from "@/lib/format/date";
import type { ExternalStepStatus } from "@/lib/types/database";

export const FOLLOW_UP_DELAY_DAYS = 3;

export function externalStepReminderRef(externalStepId: string): string {
  return `ops:external_step:${externalStepId}`;
}

export function materialReminderRef(
  projectItemId: string,
  productionStepId: string
): string {
  return `ops:material:${projectItemId}:${productionStepId}`;
}

export function shouldScheduleFollowUp(status: ExternalStepStatus): boolean {
  return status === "sent" || status === "in_progress";
}

export function followUpDueDate(): string {
  return toDateString(addDays(new Date(), FOLLOW_UP_DELAY_DAYS));
}

export function buildFollowUpTitle(
  vendorLabel: string,
  componentName?: string | null
): string {
  const part = componentName?.trim() ? `${componentName.trim()} — ` : "";
  return `${part}${vendorLabel} takibi`;
}
