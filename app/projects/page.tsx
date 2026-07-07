import { AppShell } from "@/components/layout/app-shell";
import { ErrorBanner } from "@/components/layout/error-banner";
import { ProjectList } from "@/components/projects/project-list";
import { listProjects } from "@/lib/db/projects";
import { tr } from "@/lib/i18n/tr";

export default async function ProjectsPage() {
  const { data: projects, error } = await listProjects();

  return (
    <AppShell title={tr.projects} subtitle={tr.appTagline}>
      {error ? (
        <ErrorBanner message={`${tr.projectsLoadError}: ${error}`} />
      ) : (
        <ProjectList projects={projects ?? []} />
      )}
    </AppShell>
  );
}
