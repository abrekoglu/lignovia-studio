import { AppShell } from "@/components/layout/app-shell";
import { ErrorBanner } from "@/components/layout/error-banner";
import { RemindersPagePanel } from "@/components/reminders/reminders-page-panel";
import { listProjects } from "@/lib/db/projects";
import { listReminders } from "@/lib/db/reminders";
import { tr } from "@/lib/i18n/tr";

export default async function RemindersPage() {
  const [remindersResult, projectsResult] = await Promise.all([
    listReminders(),
    listProjects(),
  ]);
  const { data: reminders, error } = remindersResult;
  const { data: projects, error: projectsError } = projectsResult;

  return (
    <AppShell title={tr.reminders} subtitle={tr.remindersSubtitle}>
      {error ? (
        <ErrorBanner message={`${tr.remindersLoadError}: ${error}`} />
      ) : projectsError ? (
        <ErrorBanner message={projectsError} />
      ) : (
        <RemindersPagePanel
          reminders={reminders ?? []}
          projects={(projects ?? []).map((project) => ({
            id: project.id,
            title: project.title,
          }))}
        />
      )}
    </AppShell>
  );
}
