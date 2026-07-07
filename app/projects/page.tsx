import { AppShell } from "@/components/layout/app-shell";
import { ErrorBanner } from "@/components/layout/error-banner";
import { ProjectList } from "@/components/projects/project-list";
import { ProjectsToolbar } from "@/components/projects/projects-toolbar";
import { listClients } from "@/lib/db/clients";
import { listProjects } from "@/lib/db/projects";
import { tr } from "@/lib/i18n/tr";

export default async function ProjectsPage() {
  const [projectsResult, clientsResult] = await Promise.all([
    listProjects(),
    listClients(),
  ]);
  const { data: projects, error } = projectsResult;
  const { data: clients, error: clientsError } = clientsResult;

  return (
    <AppShell title={tr.projects} subtitle={tr.appTagline}>
      {error ? (
        <ErrorBanner message={`${tr.projectsLoadError}: ${error}`} />
      ) : (
        <div className="space-y-4">
          {clientsError ? (
            <ErrorBanner message={clientsError} />
          ) : (
            <div className="flex justify-end">
              <ProjectsToolbar clients={clients ?? []} />
            </div>
          )}
          <ProjectList projects={projects ?? []} />
        </div>
      )}
    </AppShell>
  );
}
