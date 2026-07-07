import { ExternalStepStatusBadge } from "@/components/projects/external-step-status-badge";
import { DataRow } from "@/lib/ui/data-row";
import { EmptyState } from "@/lib/ui/empty-state";
import type { ExternalStepWithContext } from "@/lib/db/dashboard";
import { tr } from "@/lib/i18n/tr";
import { listSurface, listSurfaceDivider } from "@/lib/ui/surface-styles";
import { typography } from "@/lib/ui/typography";
import { cn } from "@/lib/utils";

type TodayExternalListProps = {
  steps: ExternalStepWithContext[];
};

function stepMeta(step: ExternalStepWithContext): string {
  const parts = [step.project.title];
  if (step.project_item?.name) {
    parts.push(step.project_item.name);
  }
  return parts.join(" · ");
}

export function TodayExternalList({ steps }: TodayExternalListProps) {
  if (steps.length === 0) {
    return <EmptyState compact>{tr.todayExternalEmpty}</EmptyState>;
  }

  return (
    <ul className={cn(listSurface, listSurfaceDivider)}>
      {steps.map((step) => (
        <DataRow
          key={step.id}
          as="li"
          href={`/projects/${step.project.id}`}
          trailing={<ExternalStepStatusBadge status={step.status} />}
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
      ))}
    </ul>
  );
}
