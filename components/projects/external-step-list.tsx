import { tr } from "@/lib/i18n/tr";
import type { ExternalStep } from "@/lib/types/database";

import { ExternalStepStatusBadge } from "./external-step-status-badge";

type ExternalStepListProps = {
  steps: ExternalStep[];
};

export function ExternalStepList({ steps }: ExternalStepListProps) {
  if (steps.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2 pt-1">
      <p className="text-xs font-medium text-muted-foreground">{tr.externalSteps}</p>
      <ul className="space-y-1.5">
        {steps.map((step) => (
          <li
            key={step.id}
            className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="min-w-0 space-y-0.5">
              <p className="text-sm font-medium">{tr.externalVendorType[step.vendor_type]}</p>
              {step.description ? (
                <p className="text-xs text-muted-foreground">{step.description}</p>
              ) : null}
            </div>
            <ExternalStepStatusBadge status={step.status} className="shrink-0 self-start" />
          </li>
        ))}
      </ul>
    </div>
  );
}
