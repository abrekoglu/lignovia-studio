import { ExternalStepFollowUpButtons } from "@/components/ops/external-step-follow-up-buttons";
import { WhatsAppPrepareButton } from "@/components/ops/whatsapp-prepare-button";
import { ExternalStepStatusSelect } from "@/components/projects/external-step-status-select";
import { DataRow } from "@/lib/ui/data-row";
import { EmptyState } from "@/lib/ui/empty-state";
import type { ExternalStepWithContext } from "@/lib/db/queue";
import { tr } from "@/lib/i18n/tr";
import { listSurface } from "@/lib/ui/surface-styles";
import { typography } from "@/lib/ui/typography";
import { cn } from "@/lib/utils";

type ExternalQueueListProps = {
  steps: ExternalStepWithContext[];
};

function stepMeta(step: ExternalStepWithContext): string {
  const parts = [step.project.title];
  if (step.project_item?.name) {
    parts.push(step.project_item.name);
  }
  return parts.join(" · ");
}

export function ExternalQueueList({ steps }: ExternalQueueListProps) {
  if (steps.length === 0) {
    return <EmptyState>{tr.queueExternalEmpty}</EmptyState>;
  }

  return (
    <ul className="space-y-2">
      {steps.map((step) => (
        <li
          key={step.id}
          className={cn(listSurface, "space-y-2 rounded-md border border-border/60 p-3")}
        >
          <DataRow
            as="div"
            href={`/projects/${step.project.id}`}
            className="px-0 py-0 hover:bg-transparent"
            trailing={
              <ExternalStepStatusSelect
                projectId={step.project.id}
                step={step}
              />
            }
          >
            <div className="space-y-1">
              <p className={typography.emphasis}>
                {tr.externalVendorType[step.vendor_type]}
              </p>
              {step.description ? (
                <p className={typography.caption}>{step.description}</p>
              ) : null}
              <p className={typography.caption}>{stepMeta(step)}</p>
            </div>
          </DataRow>
          <div className="flex flex-wrap items-center gap-2">
            <WhatsAppPrepareButton
              step={step}
              componentName={step.project_item?.name ?? step.project.title}
            />
            <ExternalStepFollowUpButtons
              projectId={step.project.id}
              step={step}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
