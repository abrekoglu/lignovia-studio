import { Suspense } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { ErrorBanner } from "@/components/layout/error-banner";
import { ProjectList } from "@/components/projects/project-list";
import { ProjectsFilterBar } from "@/components/projects/projects-filter-bar";
import { ProjectsToolbar } from "@/components/projects/projects-toolbar";
import { listClients } from "@/lib/db/clients";
import { listProjects } from "@/lib/db/projects";
import { tr } from "@/lib/i18n/tr";
import { PROJECT_STATUSES, type ProjectStatus } from "@/lib/types/database";

type ProjectsPageProps = {
  searchParams: Promise<{ status?: string; client?: string }>;
};

function isProjectStatus(value: string | undefined): value is ProjectStatus {
  return Boolean(value && PROJECT_STATUSES.includes(value as ProjectStatus));
}

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const { status: statusParam, client: clientParam } = await searchParams;
  const status = isProjectStatus(statusParam) ? statusParam : undefined;
  const clientId = clientParam?.trim() || undefined;

  const [projectsResult, clientsResult] = await Promise.all([
    listProjects({ status, clientId }),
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
            <>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <Suspense fallback={null}>
                  <ProjectsFilterBar
                    clients={(clients ?? []).map((client) => ({
                      id: client.id,
                      name: client.name,
                    }))}
                  />
                </Suspense>
                <ProjectsToolbar
                  clients={(clients ?? []).map((client) => ({
                    id: client.id,
                    name: client.name,
                  }))}
                />
              </div>
            </>
          )}
          <ProjectList projects={projects ?? []} />
        </div>
      )}
    </AppShell>
  );
}
