"use client";

import { Button } from "@/components/ui/button";
import { DataRow } from "@/lib/ui/data-row";
import { EmptyState } from "@/lib/ui/empty-state";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { ProductionStep } from "@/lib/types/database";

import { RowActionsMenu } from "./row-actions-menu";
import { StepStatusSelect } from "./step-status-select";

type ProductionStepListProps = {
  projectId: string;
  steps: ProductionStep[];
  onCreate?: () => void;
  onApplyTemplate?: () => void;
  onAiSuggest?: () => void;
  onEdit?: (step: ProductionStep) => void;
  onDelete?: (step: ProductionStep) => void;
};

export function ProductionStepList({
  projectId,
  steps,
  onCreate,
  onApplyTemplate,
  onAiSuggest,
  onEdit,
  onDelete,
}: ProductionStepListProps) {
  const hasActions = Boolean(onCreate || onApplyTemplate || onAiSuggest || onEdit || onDelete);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className={typography.subsectionLabel}>{tr.productionSteps}</p>
        <div className="flex flex-wrap gap-2">
          {onAiSuggest ? (
            <Button type="button" variant="outline" size="sm" onClick={onAiSuggest}>
              {tr.productionStepAiSuggest}
            </Button>
          ) : null}
          {onApplyTemplate ? (
            <Button type="button" variant="outline" size="sm" onClick={onApplyTemplate}>
              {tr.productionStepApplyTemplate}
            </Button>
          ) : null}
          {onCreate ? (
            <Button type="button" variant="outline" size="sm" onClick={onCreate}>
              {tr.productionStepCreate}
            </Button>
          ) : null}
        </div>
      </div>

      {steps.length === 0 ? (
        hasActions ? (
          <EmptyState compact>{tr.productionStepsEmpty}</EmptyState>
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
                  <StepStatusSelect projectId={projectId} step={step} />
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
                <p className={typography.body}>{step.name}</p>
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
