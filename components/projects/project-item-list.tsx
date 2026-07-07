import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { EmptyState } from "@/lib/ui/empty-state";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import { listSurface } from "@/lib/ui/surface-styles";
import type {
  ExternalStep,
  MaterialItem,
  ProductionStep,
  ProjectItem,
} from "@/lib/types/database";
import { cn } from "@/lib/utils";

import { ComponentSummary } from "./component-summary";
import { ExternalStepList } from "./external-step-list";
import { MaterialItemList } from "./material-item-list";
import { ProductionStepList } from "./production-step-list";
import { RowActionsMenu } from "./row-actions-menu";
import { StatusBadge } from "./status-badge";

type ProjectItemListProps = {
  projectId: string;
  items: ProjectItem[];
  stepsByItemId?: Record<string, ProductionStep[]>;
  externalStepsByItemId?: Record<string, ExternalStep[]>;
  materialItemsByItemId?: Record<string, MaterialItem[]>;
  onEdit?: (item: ProjectItem) => void;
  onDelete?: (item: ProjectItem) => void;
  onCreateStep?: (itemId: string) => void;
  onApplyTemplate?: (itemId: string) => void;
  onAiSuggest?: (itemId: string) => void;
  onEditStep?: (step: ProductionStep) => void;
  onDeleteStep?: (step: ProductionStep) => void;
  onCreateExternalStep?: (itemId: string) => void;
  onEditExternalStep?: (step: ExternalStep) => void;
  onDeleteExternalStep?: (step: ExternalStep) => void;
  onCreateMaterial?: (itemId: string) => void;
  onEditMaterial?: (item: MaterialItem) => void;
  onDeleteMaterial?: (item: MaterialItem) => void;
};

export function ProjectItemList({
  projectId,
  items,
  stepsByItemId,
  externalStepsByItemId,
  materialItemsByItemId,
  onEdit,
  onDelete,
  onCreateStep,
  onApplyTemplate,
  onAiSuggest,
  onEditStep,
  onDeleteStep,
  onCreateExternalStep,
  onEditExternalStep,
  onDeleteExternalStep,
  onCreateMaterial,
  onEditMaterial,
  onDeleteMaterial,
}: ProjectItemListProps) {
  if (items.length === 0) {
    return <EmptyState compact>{tr.projectItemsEmpty}</EmptyState>;
  }

  return (
    <Accordion multiple defaultValue={[]} className="space-y-2">
      {items.map((item) => {
        const steps = stepsByItemId?.[item.id] ?? [];
        const externalSteps = externalStepsByItemId?.[item.id] ?? [];
        const materialItems = materialItemsByItemId?.[item.id] ?? [];
        const showProductionSteps =
          Boolean(onCreateStep || onApplyTemplate || onAiSuggest || onEditStep || onDeleteStep) ||
          steps.length > 0;
        const showExternalSteps =
          Boolean(onCreateExternalStep || onEditExternalStep || onDeleteExternalStep) ||
          externalSteps.length > 0;
        const showMaterialItems =
          Boolean(onCreateMaterial || onEditMaterial || onDeleteMaterial) ||
          materialItems.length > 0;
        const hasSubLists =
          showProductionSteps || showExternalSteps || showMaterialItems;

        return (
          <AccordionItem
            key={item.id}
            value={item.id}
            className={cn(listSurface, "border-b-0 px-4 not-last:border-b-0")}
          >
            <div className="flex items-center gap-1">
              <AccordionTrigger className="min-w-0 flex-1 items-center gap-2 py-3 pr-1">
                <span className="min-w-0 flex-1">
                  <ComponentSummary item={item} steps={steps} />
                </span>
                <span className="ml-auto flex shrink-0 items-center gap-1.5">
                  <StatusBadge status={item.status} />
                </span>
              </AccordionTrigger>
              {onEdit || onDelete ? (
                <RowActionsMenu
                  className="self-center"
                  onEdit={onEdit ? () => onEdit(item) : undefined}
                  onDelete={onDelete ? () => onDelete(item) : undefined}
                  editLabel={tr.projectItemEdit}
                  deleteLabel={tr.projectDeleteAction}
                />
              ) : null}
            </div>
            <AccordionContent>
              {hasSubLists ? (
                <div className="space-y-4 border-t border-border/60 pt-4">
                  {showProductionSteps ? (
                    <ProductionStepList
                      projectId={projectId}
                      steps={steps}
                      onCreate={
                        onCreateStep ? () => onCreateStep(item.id) : undefined
                      }
                      onApplyTemplate={
                        onApplyTemplate ? () => onApplyTemplate(item.id) : undefined
                      }
                      onAiSuggest={
                        onAiSuggest ? () => onAiSuggest(item.id) : undefined
                      }
                      onEdit={onEditStep}
                      onDelete={onDeleteStep}
                    />
                  ) : null}
                  {showExternalSteps ? (
                    <ExternalStepList
                      projectId={projectId}
                      steps={externalSteps}
                      componentName={item.name}
                      onCreate={
                        onCreateExternalStep
                          ? () => onCreateExternalStep(item.id)
                          : undefined
                      }
                      onEdit={onEditExternalStep}
                      onDelete={onDeleteExternalStep}
                    />
                  ) : null}
                  {showMaterialItems ? (
                    <MaterialItemList
                      items={materialItems}
                      compact
                      onCreate={
                        onCreateMaterial ? () => onCreateMaterial(item.id) : undefined
                      }
                      onEdit={onEditMaterial}
                      onDelete={onDeleteMaterial}
                    />
                  ) : null}
                </div>
              ) : (
                <p className={cn("border-t border-border/60 pt-4", typography.bodyMuted)}>
                  {tr.projectItemNoDetails}
                </p>
              )}
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
