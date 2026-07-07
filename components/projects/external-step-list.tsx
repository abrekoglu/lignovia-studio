"use client";

import { Button } from "@/components/ui/button";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { ExternalStep } from "@/lib/types/database";
import { cn } from "@/lib/utils";

import { ExternalStepStatusSelect } from "./external-step-status-select";
import { RowActionsMenu } from "./row-actions-menu";

type ExternalStepListProps = {
  projectId: string;
  steps: ExternalStep[];
  onCreate?: () => void;
  onEdit?: (step: ExternalStep) => void;
  onDelete?: (step: ExternalStep) => void;
};

export function ExternalStepList({
  projectId,
  steps,
  onCreate,
  onEdit,
  onDelete,
}: ExternalStepListProps) {
  const hasActions = Boolean(onCreate || onEdit || onDelete);

  return (
    <div className="space-y-2 pt-1">
      <div className="flex items-center justify-between gap-2">
        <p className={typography.subsectionLabel}>{tr.externalSteps}</p>
        {onCreate ? (
          <Button type="button" variant="outline" size="sm" onClick={onCreate}>
            {tr.externalStepCreate}
          </Button>
        ) : null}
      </div>

      {steps.length === 0 ? (
        hasActions ? (
          <p
            className={cn(
              "rounded-md border border-dashed px-3 py-4 text-center",
              typography.bodyMuted
            )}
          >
            {tr.externalStepsEmpty}
          </p>
        ) : null
      ) : (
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
                {step.notes ? (
                  <p className={typography.caption}>{step.notes}</p>
                ) : null}
              </div>
              <span className="flex shrink-0 items-center gap-1 self-start">
                <ExternalStepStatusSelect projectId={projectId} step={step} />
                <RowActionsMenu
                  onEdit={onEdit ? () => onEdit(step) : undefined}
                  onDelete={onDelete ? () => onDelete(step) : undefined}
                  editLabel={tr.projectItemEdit}
                  deleteLabel={tr.projectDeleteAction}
                />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
