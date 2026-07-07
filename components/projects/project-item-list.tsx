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
  stepsByItemId?: Map<string, ProductionStep[]>;
  externalStepsByItemId?: Map<string, ExternalStep[]>;
  materialItemsByItemId?: Map<string, MaterialItem[]>;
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

  return (
    <ul className="divide-y rounded-lg border">
      {items.map((item) => {
        const steps = stepsByItemId?.get(item.id) ?? [];
        const externalSteps = externalStepsByItemId?.get(item.id) ?? [];
        const materialItems = materialItemsByItemId?.get(item.id) ?? [];
        const hasSubLists =
          steps.length > 0 || externalSteps.length > 0 || materialItems.length > 0;

        return (
          <li key={item.id} className="px-4 py-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 space-y-1">
                <p className="font-medium">{item.name}</p>
                {item.description ? (
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                ) : null}
              </div>
              <StatusBadge status={item.status} className="shrink-0 self-start" />
            </div>
            {hasSubLists ? (
              <div className="mt-3 space-y-3 border-t pt-3">
                {steps.length > 0 ? <ProductionStepList steps={steps} /> : null}
                {externalSteps.length > 0 ? (
                  <ExternalStepList steps={externalSteps} />
                ) : null}
                {materialItems.length > 0 ? (
                  <MaterialItemList items={materialItems} compact />
                ) : null}
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
