import { AppShell } from "@/components/layout/app-shell";
import { ErrorBanner } from "@/components/layout/error-banner";
import { DashboardSection } from "@/components/dashboard/dashboard-section";
import { TodayExternalList } from "@/components/dashboard/today-external-list";
import { TodayQuickActions } from "@/components/dashboard/today-quick-actions";
import { TodayWorkshopList } from "@/components/dashboard/today-workshop-list";
import { DailyPlanTrigger } from "@/components/ops/daily-plan-sheet";
import { ShoppingListPanel } from "@/components/ops/shopping-list-panel";
import { ProjectList } from "@/components/projects/project-list";
import { ReminderList } from "@/components/reminders/reminder-list";
import { listClients } from "@/lib/db/clients";
import {
  listInProgressProductionSteps,
  listOverdueReminders,
  listPendingExternalSteps,
  listUpcomingDeadlines,
} from "@/lib/db/dashboard";
import { listAggregatedShoppingMaterials } from "@/lib/db/shopping-list";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import { cn } from "@/lib/utils";

export default async function Home() {
  const [
    workshopResult,
    externalResult,
    deadlinesResult,
    overdueResult,
    shoppingResult,
    clientsResult,
  ] = await Promise.all([
    listInProgressProductionSteps(),
    listPendingExternalSteps(),
    listUpcomingDeadlines(),
    listOverdueReminders(),
    listAggregatedShoppingMaterials(6),
    listClients(),
  ]);

  const loadError =
    workshopResult.error ??
    externalResult.error ??
    deadlinesResult.error ??
    overdueResult.error ??
    shoppingResult.error ??
    clientsResult.error;

  return (
    <AppShell
      title={tr.dashboard}
      subtitle={tr.dashboardSubtitle}
      headerContent={
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h1 className={typography.pageTitle}>{tr.dashboard}</h1>
            <p className={cn(typography.bodyMuted)}>{tr.dashboardSubtitle}</p>
          </div>
          <DailyPlanTrigger />
        </div>
      }
    >
      {loadError ? (
        <ErrorBanner message={`${tr.dashboardLoadError}: ${loadError}`} />
      ) : (
        <div className="space-y-8">
          <DashboardSection
            title={tr.todayWorkshopQueue}
            viewAllHref="/queue"
            viewAllLabel={tr.todayViewQueue}
          >
            <TodayWorkshopList steps={workshopResult.data ?? []} />
          </DashboardSection>

          <DashboardSection
            title={tr.todayExternalPending}
            viewAllHref="/queue"
            viewAllLabel={tr.todayViewQueue}
          >
            <TodayExternalList steps={externalResult.data ?? []} />
          </DashboardSection>

          <DashboardSection
            title={tr.todayShoppingList}
            viewAllHref="/shopping"
            viewAllLabel={tr.shoppingListViewAll}
          >
            <ShoppingListPanel
              items={shoppingResult.data ?? []}
              compact
              viewAllHref="/shopping"
            />
          </DashboardSection>

          <DashboardSection
            title={tr.todayUpcomingDeadlines}
            viewAllHref="/calendar"
            viewAllLabel={tr.todayViewCalendar}
          >
            <ProjectList projects={deadlinesResult.data ?? []} />
          </DashboardSection>

          <DashboardSection
            title={tr.todayOverdueReminders}
            viewAllHref="/reminders"
            viewAllLabel={tr.dashboardViewAllReminders}
          >
            <ReminderList
              reminders={overdueResult.data ?? []}
              showProject
              showComplete
              emptyMessage={tr.todayOverdueEmpty}
            />
          </DashboardSection>

          <DashboardSection title={tr.todayQuickActions}>
            <TodayQuickActions clients={clientsResult.data ?? []} />
          </DashboardSection>
        </div>
      )}
    </AppShell>
  );
}
