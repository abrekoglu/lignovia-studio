import { StepStatusSelect } from "@/components/projects/step-status-select";
import { DataRow } from "@/lib/ui/data-row";
import { EmptyState } from "@/lib/ui/empty-state";
import type { ProductionStepWithContext } from "@/lib/db/queue";
import { tr } from "@/lib/i18n/tr";
import { listSurface, listSurfaceDivider } from "@/lib/ui/surface-styles";
import { typography } from "@/lib/ui/typography";
import { cn } from "@/lib/utils";

type WorkshopQueueListProps = {
  steps: ProductionStepWithContext[];
};

function stepMeta(step: ProductionStepWithContext): string {
  const parts = [step.project.title];
  if (step.project_item?.name) {
    parts.push(step.project_item.name);
  }
  return parts.join(" · ");
}

export function WorkshopQueueList({ steps }: WorkshopQueueListProps) {
  if (steps.length === 0) {
    return <EmptyState>{tr.queueWorkshopEmpty}</EmptyState>;
  }

  return (
    <ul className={cn(listSurface, listSurfaceDivider)}>
      {steps.map((step) => (
        <DataRow
          key={step.id}
          as="li"
          href={`/projects/${step.project.id}`}
          trailing={
            <StepStatusSelect projectId={step.project.id} step={step} />
          }
        >
          <div className="space-y-1">
            <p className={typography.emphasis}>{step.name}</p>
            <p className={typography.caption}>{stepMeta(step)}</p>
            {step.notes ? (
              <p className={typography.caption}>{step.notes}</p>
            ) : null}
          </div>
        </DataRow>
      ))}
    </ul>
  );
}
