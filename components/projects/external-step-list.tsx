import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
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
      <p className={typography.subsectionLabel}>{tr.externalSteps}</p>
      <ul className="space-y-1.5">
        {steps.map((step) => (
          <li
            key={step.id}
            className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="min-w-0 space-y-0.5">
              <p className={typography.emphasis}>
                {tr.externalVendorType[step.vendor_type]}
              </p>
              {step.description ? (
                <p className={typography.caption}>{step.description}</p>
              ) : null}
            </div>
            <ExternalStepStatusBadge status={step.status} className="shrink-0 self-start" />
          </li>
        ))}
      </ul>
    </div>
  );
}
