import { tr } from "@/lib/i18n/tr";
import type { ProductionStep } from "@/lib/types/database";

import { StepStatusBadge } from "./step-status-badge";

type ProductionStepListProps = {
  steps: ProductionStep[];
};

export function ProductionStepList({ steps }: ProductionStepListProps) {
  if (steps.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2 pt-1">
      <p className="text-xs font-medium text-muted-foreground">{tr.productionSteps}</p>
      <ul className="space-y-1.5">
        {steps.map((step) => (
          <li
            key={step.id}
            className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="min-w-0 space-y-0.5">
              <p className="text-sm">{step.name}</p>
              {step.notes ? (
                <p className="text-xs text-muted-foreground">{step.notes}</p>
              ) : null}
            </div>
            <StepStatusBadge status={step.status} className="shrink-0 self-start" />
          </li>
        ))}
      </ul>
    </div>
  );
}
