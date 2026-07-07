import Link from "next/link";
import { notFound } from "next/navigation";

import { ProjectItemList } from "@/components/projects/project-item-list";
import { StatusBadge } from "@/components/projects/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { listProductionStepsByProject } from "@/lib/db/production-steps";
import { getProject } from "@/lib/db/projects";
import type { ProductionStep } from "@/lib/types/database";
import { formatProjectDeadline } from "@/lib/format/deadline";
import { tr } from "@/lib/i18n/tr";
import { cn } from "@/lib/utils";

type ProjectDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { id } = await params;
  const [projectResult, stepsResult] = await Promise.all([
    getProject(id),
    listProductionStepsByProject(id),
  ]);
  const { data: project, error } = projectResult;
  const { data: productionSteps, error: stepsError } = stepsResult;

  if (error) {
    return (
      <div className="flex min-h-full flex-col bg-background">
        <header className="border-b px-6 py-4">
          <div className="mx-auto max-w-3xl">
            <Link
              href="/projects"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mb-2")}
            >
              ← {tr.backToProjects}
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 p-6">
          <p className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {tr.projectLoadError}: {error}
          </p>
        </main>
      </div>
    );
  }

  if (!project) {
    notFound();
  }

  const stepsByItemId = groupStepsByItemId(productionSteps ?? []);

  return (
    <div className="flex min-h-full flex-col bg-background">
      <header className="border-b px-6 py-4">
        <div className="mx-auto max-w-3xl space-y-3">
          <Link
            href="/projects"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "-ml-2.5")}
          >
            ← {tr.backToProjects}
          </Link>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-xl font-semibold">{project.title}</h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="text-sm text-muted-foreground">{project.client.name}</p>
            <p className="text-sm text-muted-foreground">
              {tr.deadline}: {formatProjectDeadline(project.deadline, project.priority)}
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-4 p-6">
        {project.description ? (
          <p className="text-sm text-muted-foreground">{project.description}</p>
        ) : null}

        {stepsError ? (
          <p className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {tr.productionStepsLoadError}: {stepsError}
          </p>
        ) : null}

        <section className="space-y-3">
          <h2 className="text-sm font-medium">{tr.projectItems}</h2>
          <ProjectItemList items={project.project_items} stepsByItemId={stepsByItemId} />
        </section>
      </main>
    </div>
  );
}

function groupStepsByItemId(steps: ProductionStep[]): Map<string, ProductionStep[]> {
  const grouped = new Map<string, ProductionStep[]>();

  for (const step of steps) {
    if (!step.project_item_id) {
      continue;
    }

    const existing = grouped.get(step.project_item_id) ?? [];
    existing.push(step);
    grouped.set(step.project_item_id, existing);
  }

  return grouped;
}
