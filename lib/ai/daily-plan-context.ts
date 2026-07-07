import {
  listOverdueReminders,
  listUpcomingDeadlines,
  type ExternalStepWithContext,
  type ProductionStepWithContext,
} from "@/lib/db/dashboard";
import { listExternalSupplyQueue, listWorkshopQueue } from "@/lib/db/queue";
import { listAggregatedShoppingMaterials } from "@/lib/db/shopping-list";
import type { AggregatedMaterial } from "@/lib/db/shopping-list";
import type { ProjectWithClient, ReminderWithProject } from "@/lib/types/database";

export type DailyPlanContext = {
  workshopSteps: ProductionStepWithContext[];
  externalSteps: ExternalStepWithContext[];
  materials: AggregatedMaterial[];
  overdueReminders: ReminderWithProject[];
  upcomingDeadlines: ProjectWithClient[];
};

export async function collectDailyPlanContext(): Promise<{
  data: DailyPlanContext | null;
  error: string | null;
}> {
  const [
    workshopQueue,
    externalQueue,
    materials,
    overdue,
    deadlines,
  ] = await Promise.all([
    listWorkshopQueue(),
    listExternalSupplyQueue(),
    listAggregatedShoppingMaterials(20),
    listOverdueReminders(),
    listUpcomingDeadlines(),
  ]);

  const error =
    workshopQueue.error ??
    externalQueue.error ??
    materials.error ??
    overdue.error ??
    deadlines.error;

  if (error) {
    return { data: null, error };
  }

  return {
    data: {
      workshopSteps: workshopQueue.data ?? [],
      externalSteps: externalQueue.data ?? [],
      materials: materials.data ?? [],
      overdueReminders: overdue.data ?? [],
      upcomingDeadlines: deadlines.data ?? [],
    },
    error: null,
  };
}

export function serializeDailyPlanContext(context: DailyPlanContext): string {
  const payload = {
    workshop_steps: context.workshopSteps.map((step) => ({
      id: step.id,
      project_id: step.project_id,
      project_title: step.project.title,
      component_name: step.project_item?.name ?? null,
      name: step.name,
      updated_at: step.updated_at,
    })),
    external_steps: context.externalSteps.map((step) => ({
      id: step.id,
      project_id: step.project_id,
      project_title: step.project.title,
      component_name: step.project_item?.name ?? null,
      vendor_type: step.vendor_type,
      description: step.description,
      status: step.status,
      updated_at: step.updated_at,
    })),
    materials: context.materials.map((item) => ({
      name: item.name,
      unit: item.unit,
      quantity: item.quantity,
      projects: item.projectTitles,
    })),
    overdue_reminders: context.overdueReminders.map((reminder) => ({
      id: reminder.id,
      project_id: reminder.project_id,
      project_title: reminder.project?.title ?? null,
      title: reminder.title,
      reminder_type: reminder.reminder_type,
      due_date: reminder.due_date,
    })),
    upcoming_deadlines: context.upcomingDeadlines.map((project) => ({
      id: project.id,
      title: project.title,
      deadline: project.deadline,
      priority: project.priority,
      client_name: project.client.name,
    })),
  };

  return JSON.stringify(payload, null, 2);
}
