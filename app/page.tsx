import { AppShell } from "@/components/layout/app-shell";
import { ErrorBanner } from "@/components/layout/error-banner";
import { DashboardSection } from "@/components/dashboard/dashboard-section";
import { TodayExternalList } from "@/components/dashboard/today-external-list";
import { TodayQuickActions } from "@/components/dashboard/today-quick-actions";
import { TodayWorkshopList } from "@/components/dashboard/today-workshop-list";
import { ProjectList } from "@/components/projects/project-list";
import { ReminderList } from "@/components/reminders/reminder-list";
import { listClients } from "@/lib/db/clients";
import {
  listInProgressProductionSteps,
  listOverdueReminders,
  listPendingExternalSteps,
  listUpcomingDeadlines,
} from "@/lib/db/dashboard";
import { tr } from "@/lib/i18n/tr";

export default async function Home() {
  const [
    workshopResult,
    externalResult,
    deadlinesResult,
    overdueResult,
    clientsResult,
  ] = await Promise.all([
    listInProgressProductionSteps(),
    listPendingExternalSteps(),
    listUpcomingDeadlines(),
    listOverdueReminders(),
    listClients(),
  ]);

  const loadError =
    workshopResult.error ??
    externalResult.error ??
    deadlinesResult.error ??
    overdueResult.error ??
    clientsResult.error;

  return (
    <AppShell title={tr.dashboard} subtitle={tr.dashboardSubtitle}>
      {loadError ? (
        <ErrorBanner message={`${tr.dashboardLoadError}: ${loadError}`} />
      ) : (
        <div className="space-y-8">
          <DashboardSection title={tr.todayWorkshopQueue}>
            <TodayWorkshopList steps={workshopResult.data ?? []} />
          </DashboardSection>

          <DashboardSection title={tr.todayExternalPending}>
            <TodayExternalList steps={externalResult.data ?? []} />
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
