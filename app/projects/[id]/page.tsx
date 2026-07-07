import Link from "next/link";
import { notFound } from "next/navigation";

import { FieldNoteList } from "@/components/projects/field-note-list";
import { MaterialItemList } from "@/components/projects/material-item-list";
import { ProjectItemList } from "@/components/projects/project-item-list";
import { StatusBadge } from "@/components/projects/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { listExternalStepsByProject } from "@/lib/db/external-steps";
import { listFieldNotesByProject } from "@/lib/db/field-notes";
import { listMaterialItemsByProject } from "@/lib/db/material-items";
import { listProductionStepsByProject } from "@/lib/db/production-steps";
import { getProject } from "@/lib/db/projects";
import { formatProjectDeadline } from "@/lib/format/deadline";
import { tr } from "@/lib/i18n/tr";
import { cn } from "@/lib/utils";

type ProjectDetailPageProps = {
  params: Promise<{ id: string }>;
};

import type { MaterialItem } from "@/lib/types/database";

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { id } = await params;
  const [projectResult, stepsResult, externalStepsResult, fieldNotesResult, materialItemsResult] =
    await Promise.all([
      getProject(id),
      listProductionStepsByProject(id),
      listExternalStepsByProject(id),
      listFieldNotesByProject(id),
      listMaterialItemsByProject(id),
    ]);
  const { data: project, error } = projectResult;
  const { data: productionSteps, error: stepsError } = stepsResult;
  const { data: externalSteps, error: externalStepsError } = externalStepsResult;
  const { data: fieldNotes, error: fieldNotesError } = fieldNotesResult;
  const { data: materialItems, error: materialItemsError } = materialItemsResult;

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
  const externalStepsByItemId = groupStepsByItemId(externalSteps ?? []);
  const { projectLevel: projectMaterials, byItemId: materialItemsByItemId } =
    groupMaterialItems(materialItems ?? []);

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

        {externalStepsError ? (
          <p className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {tr.externalStepsLoadError}: {externalStepsError}
          </p>
        ) : null}

        {fieldNotesError ? (
          <p className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {tr.fieldNotesLoadError}: {fieldNotesError}
          </p>
        ) : null}

        {materialItemsError ? (
          <p className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {tr.materialItemsLoadError}: {materialItemsError}
          </p>
        ) : null}

        <section className="space-y-3">
          <h2 className="text-sm font-medium">{tr.fieldNotes}</h2>
          <FieldNoteList notes={fieldNotes ?? []} />
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-medium">{tr.materialItems}</h2>
          {projectMaterials.length > 0 ? (
            <MaterialItemList items={projectMaterials} />
          ) : (materialItems ?? []).length === 0 ? (
            <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
              {tr.materialItemsEmpty}
            </p>
          ) : null}
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-medium">{tr.projectItems}</h2>
          <ProjectItemList
            items={project.project_items}
            stepsByItemId={stepsByItemId}
            externalStepsByItemId={externalStepsByItemId}
            materialItemsByItemId={materialItemsByItemId}
          />
        </section>
      </main>
    </div>
  );
}

function groupStepsByItemId<T extends { project_item_id: string | null }>(
  steps: T[]
): Map<string, T[]> {
  const grouped = new Map<string, T[]>();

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

function groupMaterialItems(items: MaterialItem[]) {
  const projectLevel: MaterialItem[] = [];
  const byItemId = new Map<string, MaterialItem[]>();

  for (const item of items) {
    if (!item.project_item_id) {
      projectLevel.push(item);
      continue;
    }

    const existing = byItemId.get(item.project_item_id) ?? [];
    existing.push(item);
    byItemId.set(item.project_item_id, existing);
  }

  return { projectLevel, byItemId };
}
