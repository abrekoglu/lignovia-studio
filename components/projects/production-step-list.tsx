import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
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
      <p className={typography.subsectionLabel}>{tr.productionSteps}</p>
      <ul className="space-y-1.5">
        {steps.map((step) => (
          <li
            key={step.id}
            className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="min-w-0 space-y-0.5">
              <p className={typography.body}>{step.name}</p>
              {step.notes ? (
                <p className={typography.caption}>{step.notes}</p>
              ) : null}
            </div>
            <StepStatusBadge status={step.status} className="shrink-0 self-start" />
          </li>
        ))}
      </ul>
    </div>
  );
}
