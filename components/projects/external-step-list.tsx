"use client";

import { Button } from "@/components/ui/button";
import { DataRow } from "@/lib/ui/data-row";
import { EmptyState } from "@/lib/ui/empty-state";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { ExternalStep } from "@/lib/types/database";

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
    <div className="space-y-2">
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
          <EmptyState compact>{tr.externalStepsEmpty}</EmptyState>
        ) : null
      ) : (
        <ul className="space-y-1">
          {steps.map((step) => (
            <DataRow
              key={step.id}
              as="li"
              className="rounded-md px-0 py-2 hover:bg-muted/30"
              trailing={
                <>
                  <ExternalStepStatusSelect projectId={projectId} step={step} />
                  <RowActionsMenu
                    onEdit={onEdit ? () => onEdit(step) : undefined}
                    onDelete={onDelete ? () => onDelete(step) : undefined}
                    editLabel={tr.projectItemEdit}
                    deleteLabel={tr.projectDeleteAction}
                  />
                </>
              }
            >
              <div className="space-y-0.5">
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
            </DataRow>
          ))}
        </ul>
      )}
    </div>
  );
}
