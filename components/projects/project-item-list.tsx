import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { tr } from "@/lib/i18n/tr";
import type {
  ExternalStep,
  MaterialItem,
  ProductionStep,
  ProjectItem,
} from "@/lib/types/database";

import { ExternalStepList } from "./external-step-list";
import { MaterialItemList } from "./material-item-list";
import { ProductionStepList } from "./production-step-list";
import { StatusBadge } from "./status-badge";

type ProjectItemListProps = {
  items: ProjectItem[];
  stepsByItemId?: Record<string, ProductionStep[]>;
  externalStepsByItemId?: Record<string, ExternalStep[]>;
  materialItemsByItemId?: Record<string, MaterialItem[]>;
};

export function ProjectItemList({
  items,
  stepsByItemId,
  externalStepsByItemId,
  materialItemsByItemId,
}: ProjectItemListProps) {
  if (items.length === 0) {
    return (
      <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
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
            <AccordionTrigger className="hover:no-underline">
              <span className="flex flex-1 items-start justify-between gap-3 pr-2">
                <span className="min-w-0 space-y-1 text-left">
                  <span className="block font-medium">{item.name}</span>
                  {item.description ? (
                    <span className="block text-xs font-normal text-muted-foreground">
                      {item.description}
                    </span>
                  ) : null}
                </span>
                <StatusBadge status={item.status} className="shrink-0" />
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
                <p className="border-t pt-3 text-sm text-muted-foreground">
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
