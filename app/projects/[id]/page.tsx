import Link from "next/link";
import { notFound } from "next/navigation";

import { AppShell } from "@/components/layout/app-shell";
import { ErrorBanner } from "@/components/layout/error-banner";
import { ClientHeader } from "@/components/projects/client-header";
import { DiscoveryCtaBanner } from "@/components/projects/discovery-cta-banner";
import { PlanningCtaBanner } from "@/components/projects/planning-cta-banner";
import { QuotePanel } from "@/components/projects/quote-panel";
import { ProjectDetailActions } from "@/components/projects/project-detail-actions";
import { ProjectDetailTabs } from "@/components/projects/project-detail-tabs";
import { StatusBadge } from "@/components/projects/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { listClients } from "@/lib/db/clients";
import { listExternalStepsByProject } from "@/lib/db/external-steps";
import { listFieldNotesByProject } from "@/lib/db/field-notes";
import { listMaterialItemsByProject } from "@/lib/db/material-items";
import { listProductionStepsByProject } from "@/lib/db/production-steps";
import { listRemindersByProject } from "@/lib/db/reminders";
import { getProject } from "@/lib/db/projects";
import { formatProjectDeadline } from "@/lib/format/deadline";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { MaterialItem } from "@/lib/types/database";
import { isDiscoveryPhase, isPlanApproved, isPlanningPhase, isQuoteDraft, isQuoteSent, isQuotingPhase, parseProjectSpec } from "@/lib/types/project-spec";
import { cn } from "@/lib/utils";

type ProjectDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    suggestTemplates?: string;
    suggestComponents?: string;
    tab?: string;
    addFieldNote?: string;
  }>;
};

export default async function ProjectDetailPage({
  params,
  searchParams,
}: ProjectDetailPageProps) {
  const { id } = await params;
  const { suggestTemplates, suggestComponents, tab, addFieldNote } = await searchParams;
  const [
    projectResult,
    clientsResult,
    stepsResult,
    externalStepsResult,
    fieldNotesResult,
    materialItemsResult,
    remindersResult,
  ] = await Promise.all([
    getProject(id),
    listClients(),
    listProductionStepsByProject(id),
    listExternalStepsByProject(id),
    listFieldNotesByProject(id),
    listMaterialItemsByProject(id),
    listRemindersByProject(id),
  ]);
  const { data: project, error } = projectResult;
  const { data: clients, error: clientsError } = clientsResult;
  const { data: productionSteps, error: stepsError } = stepsResult;
  const { data: externalSteps, error: externalStepsError } = externalStepsResult;
  const { data: fieldNotes, error: fieldNotesError } = fieldNotesResult;
  const { data: materialItems, error: materialItemsError } = materialItemsResult;
  const { data: reminders, error: remindersError } = remindersResult;

  if (error) {
    return (
      <AppShell
        headerContent={
          <Link
            href="/projects"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "-ml-2.5")}
          >
            ← {tr.backToProjects}
          </Link>
        }
      >
        <ErrorBanner message={`${tr.projectLoadError}: ${error}`} />
      </AppShell>
    );
  }

  if (!project) {
    notFound();
  }

  const stepsByItemId = groupStepsByItemId(productionSteps ?? []);
  const externalStepsByItemId = groupStepsByItemId(externalSteps ?? []);
  const { projectLevel: projectMaterials, byItemId: materialItemsByItemId } =
    groupMaterialItems(materialItems ?? []);
  const loadErrors = [
    stepsError && `${tr.productionStepsLoadError}: ${stepsError}`,
    externalStepsError && `${tr.externalStepsLoadError}: ${externalStepsError}`,
    fieldNotesError && `${tr.fieldNotesLoadError}: ${fieldNotesError}`,
    materialItemsError && `${tr.materialItemsLoadError}: ${materialItemsError}`,
    remindersError && `${tr.remindersLoadError}: ${remindersError}`,
  ].filter(Boolean) as string[];

  const showDiscoveryCta = isDiscoveryPhase(project.spec, project.status);
  const showPlanningCta = isPlanningPhase(project.spec, project.status);
  const showQuotePanel = isQuotingPhase(project.spec, project.status);
  const planApproved = isPlanApproved(project.spec, project.status);
  const quoteDraft = isQuoteDraft(project.spec, project.status);
  const quoteSent = isQuoteSent(project.spec, project.status);
  const parsedSpec = parseProjectSpec(project.spec, project.status);
  const defaultTab = tab === "info" ? "info" : "work";

  return (
    <AppShell
      headerContent={
        <div className="space-y-3">
          <Link
            href="/projects"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "-ml-2.5")}
          >
            ← {tr.backToProjects}
          </Link>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className={typography.pageTitle}>{project.title}</h1>
              <StatusBadge status={project.status} />
            </div>
            <ClientHeader client={project.client} projectId={project.id} />
            <p className={typography.bodyMuted}>
              {tr.deadline}: {formatProjectDeadline(project.deadline, project.priority)}
            </p>
            {!clientsError && clients ? (
              <ProjectDetailActions project={project} clients={clients} />
            ) : null}
          </div>
        </div>
      }
      mainClassName="space-y-4"
    >
      {loadErrors.map((message) => (
        <ErrorBanner key={message} message={message} />
      ))}
      {clientsError ? <ErrorBanner message={clientsError} /> : null}

      {showDiscoveryCta ? (
        <DiscoveryCtaBanner projectId={project.id} fieldNotes={fieldNotes ?? []} />
      ) : null}

      {showPlanningCta ? (
        <PlanningCtaBanner
          projectId={project.id}
          componentCount={project.project_items.length}
          planApproved={planApproved}
        />
      ) : null}

      {showQuotePanel ? (
        <QuotePanel
          projectId={project.id}
          projectTitle={project.title}
          lines={parsedSpec.quote.lines}
          notes={parsedSpec.quote.notes}
          estimatedDeadline={parsedSpec.estimated_deadline}
          readOnly={quoteSent && !quoteDraft}
          quoteSent={quoteSent}
        />
      ) : null}

      <ProjectDetailTabs
        key={`${project.id}-${defaultTab}-${suggestComponents === "1" ? "suggest" : "default"}`}
        projectId={project.id}
        projectTitle={project.title}
        description={project.description}
        reminders={reminders ?? []}
        remindersTotal={(reminders ?? []).length}
        projectMaterials={projectMaterials}
        materialItemsTotal={(materialItems ?? []).length}
        projectItems={project.project_items}
        stepsByItemId={mapToRecord(stepsByItemId)}
        externalStepsByItemId={mapToRecord(externalStepsByItemId)}
        materialItemsByItemId={mapToRecord(materialItemsByItemId)}
        fieldNotes={fieldNotes ?? []}
        suggestTemplates={suggestTemplates === "1"}
        suggestComponents={suggestComponents === "1"}
        defaultTab={defaultTab}
        addFieldNote={addFieldNote === "1"}
      />
    </AppShell>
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

function mapToRecord<T>(map: Map<string, T[]>): Record<string, T[]> {
  return Object.fromEntries(map);
}
