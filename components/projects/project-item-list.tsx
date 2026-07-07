import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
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

type ProjectItemListProps = {
  projectId: string;
  items: ProjectItem[];
  stepsByItemId?: Record<string, ProductionStep[]>;
  externalStepsByItemId?: Record<string, ExternalStep[]>;
  materialItemsByItemId?: Record<string, MaterialItem[]>;
  onEdit?: (item: ProjectItem) => void;
  onDelete?: (item: ProjectItem) => void;
  onCreateStep?: (itemId: string) => void;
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
    return (
      <p
        className={cn(
          "rounded-lg border border-dashed px-4 py-6 text-center",
          typography.bodyMuted
        )}
      >
        {tr.projectItemsEmpty}
      </p>
    );
  }

  return (
    <Accordion multiple defaultValue={[]} className="divide-y rounded-lg border">
      {items.map((item) => {
        const steps = stepsByItemId?.[item.id] ?? [];
        const externalSteps = externalStepsByItemId?.[item.id] ?? [];
        const materialItems = materialItemsByItemId?.[item.id] ?? [];
        const showProductionSteps =
          Boolean(onCreateStep || onEditStep || onDeleteStep) || steps.length > 0;
        const showExternalSteps =
          Boolean(onCreateExternalStep || onEditExternalStep || onDeleteExternalStep) ||
          externalSteps.length > 0;
        const showMaterialItems =
          Boolean(onCreateMaterial || onEditMaterial || onDeleteMaterial) ||
          materialItems.length > 0;
        const hasSubLists =
          showProductionSteps || showExternalSteps || showMaterialItems;

        return (
          <AccordionItem key={item.id} value={item.id} className="px-4">
            <div className="flex items-start gap-1">
              <AccordionTrigger className="min-w-0 flex-1">
                <ComponentSummary item={item} steps={steps} />
              </AccordionTrigger>
              {onEdit || onDelete ? (
                <span className="shrink-0 self-center">
                  <RowActionsMenu
                    onEdit={onEdit ? () => onEdit(item) : undefined}
                    onDelete={onDelete ? () => onDelete(item) : undefined}
                    editLabel={tr.projectItemEdit}
                    deleteLabel={tr.projectDeleteAction}
                  />
                </span>
              ) : null}
            </div>
            <AccordionContent>
              {hasSubLists ? (
                <div className="space-y-3 border-t pt-3">
                  {showProductionSteps ? (
                    <ProductionStepList
                      projectId={projectId}
                      steps={steps}
                      onCreate={
                        onCreateStep ? () => onCreateStep(item.id) : undefined
                      }
                      onEdit={onEditStep}
                      onDelete={onDeleteStep}
                    />
                  ) : null}
                  {showExternalSteps ? (
                    <ExternalStepList
                      projectId={projectId}
                      steps={externalSteps}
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
                <p className={cn("border-t pt-3", typography.bodyMuted)}>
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
