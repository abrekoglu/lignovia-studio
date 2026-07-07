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
};

export function ProjectItemList({
  items,
  stepsByItemId,
  externalStepsByItemId,
  materialItemsByItemId,
  onEdit,
  onDelete,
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
        const hasSubLists =
          steps.length > 0 || externalSteps.length > 0 || materialItems.length > 0;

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
                  {steps.length > 0 ? <ProductionStepList steps={steps} /> : null}
                  {externalSteps.length > 0 ? (
                    <ExternalStepList steps={externalSteps} />
                  ) : null}
                  {materialItems.length > 0 ? (
                    <MaterialItemList items={materialItems} compact />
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
