import { AppShell } from "@/components/layout/app-shell";
import { ErrorBanner } from "@/components/layout/error-banner";
import { DashboardSection } from "@/components/dashboard/dashboard-section";
import { ProjectList } from "@/components/projects/project-list";
import { ReminderList } from "@/components/reminders/reminder-list";
import { listActiveProjects, listUpcomingReminders } from "@/lib/db/dashboard";
import { tr } from "@/lib/i18n/tr";

export default async function Home() {
  const [projectsResult, remindersResult] = await Promise.all([
    listActiveProjects(),
    listUpcomingReminders(),
  ]);

  const { data: projects, error: projectsError } = projectsResult;
  const { data: reminders, error: remindersError } = remindersResult;
  const loadError = projectsError ?? remindersError;

  return (
    <AppShell title={tr.dashboard} subtitle={tr.dashboardSubtitle}>
      {loadError ? (
        <ErrorBanner message={`${tr.dashboardLoadError}: ${loadError}`} />
      ) : (
        <div className="space-y-8">
          <DashboardSection
            title={tr.dashboardActiveProjects}
            viewAllHref="/projects"
            viewAllLabel={tr.dashboardViewAllProjects}
          >
            <ProjectList projects={projects ?? []} />
          </DashboardSection>

          <DashboardSection
            title={tr.dashboardUpcomingReminders}
            viewAllHref="/reminders"
            viewAllLabel={tr.dashboardViewAllReminders}
          >
            <ReminderList reminders={reminders ?? []} showProject />
          </DashboardSection>
        </div>
      )}
    </AppShell>
  );
}
