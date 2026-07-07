import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type {
  ExternalStep,
  MaterialItem,
  ProductionStep,
  ProjectItem,
} from "@/lib/types/database";
import { cn } from "@/lib/utils";

import { ExternalStepList } from "./external-step-list";
import { MaterialItemList } from "./material-item-list";
import { ProductionStepList } from "./production-step-list";
import { StatusBadge } from "./status-badge";

type ProjectItemListProps = {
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

  const defaultOpen = items.length === 1 ? [items[0].id] : [];

  return (
    <Accordion
      multiple
      defaultValue={defaultOpen}
      className="divide-y rounded-lg border"
    >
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
          showProductionSteps ||
          showExternalSteps ||
          showMaterialItems;

        return (
          <AccordionItem key={item.id} value={item.id} className="px-4">
            <AccordionTrigger>
              <span className="flex flex-1 items-start justify-between gap-3 pr-2">
                <span className="min-w-0 space-y-1 text-left">
                  <span className={cn("block", typography.emphasis)}>{item.name}</span>
                  {item.description ? (
                    <span className={cn("block font-normal", typography.caption)}>
                      {item.description}
                    </span>
                  ) : null}
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <StatusBadge status={item.status} />
                  {onEdit || onDelete ? (
                    <span
                      className="flex gap-1"
                      onClick={(event) => event.stopPropagation()}
                      onKeyDown={(event) => event.stopPropagation()}
                    >
                      {onEdit ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onEdit(item)}
                        >
                          {tr.projectItemEdit}
                        </Button>
                      ) : null}
                      {onDelete ? (
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => onDelete(item)}
                        >
                          {tr.projectDeleteAction}
                        </Button>
                      ) : null}
                    </span>
                  ) : null}
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              {hasSubLists ? (
                <div className="space-y-3 border-t pt-3">
                  {showProductionSteps ? (
                    <ProductionStepList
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
