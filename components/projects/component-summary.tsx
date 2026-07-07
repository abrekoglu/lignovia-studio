import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { ProductionStep, ProjectItem } from "@/lib/types/database";
import { cn } from "@/lib/utils";

import { StatusBadge } from "./status-badge";

function findNextStep(steps: ProductionStep[]): ProductionStep | null {
  const inProgress = steps.find((step) => step.status === "in_progress");
  if (inProgress) {
    return inProgress;
  }

  return steps.find((step) => step.status === "pending") ?? null;
}

type ComponentSummaryProps = {
  item: ProjectItem;
  steps: ProductionStep[];
};

export function ComponentSummary({ item, steps }: ComponentSummaryProps) {
  const doneCount = steps.filter((step) => step.status === "done").length;
  const totalCount = steps.length;
  const nextStep = findNextStep(steps);

  return (
    <span className="flex min-w-0 flex-1 items-start justify-between gap-3 pr-2">
      <span className="min-w-0 space-y-1 text-left">
        <span className={cn("block", typography.emphasis)}>{item.name}</span>
        {item.description ? (
          <span className={cn("block font-normal", typography.caption)}>
            {item.description}
          </span>
        ) : null}
        {totalCount > 0 ? (
          <span className={cn("block font-normal", typography.caption)}>
            {nextStep ? (
              <>
                <span className="text-muted-foreground">{tr.componentNextStep}: </span>
                {nextStep.name}
                <span className="text-muted-foreground"> · </span>
              </>
            ) : null}
            {tr.componentProgress(doneCount, totalCount)}
          </span>
        ) : null}
      </span>
      <StatusBadge status={item.status} />
    </span>
  );
}
