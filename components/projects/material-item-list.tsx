import { Button } from "@/components/ui/button";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { MaterialItem } from "@/lib/types/database";
import { cn } from "@/lib/utils";

type MaterialItemListProps = {
  items: MaterialItem[];
  compact?: boolean;
  onCreate?: () => void;
  onEdit?: (item: MaterialItem) => void;
  onDelete?: (item: MaterialItem) => void;
};

function formatQuantity(quantity: number): string {
  if (Number.isInteger(quantity)) {
    return String(quantity);
  }

  return quantity.toLocaleString("tr-TR", { maximumFractionDigits: 3 });
}

export function MaterialItemList({
  items,
  compact = false,
  onCreate,
  onEdit,
  onDelete,
}: MaterialItemListProps) {
  const hasActions = Boolean(onCreate || onEdit || onDelete);

  if (items.length === 0 && !hasActions) {
    return null;
  }

  return (
    <div className={compact ? "space-y-2 pt-1" : "space-y-2"}>
      {compact || onCreate ? (
        <div className="flex items-center justify-between gap-2">
          {compact ? (
            <p className={typography.subsectionLabel}>{tr.materialItems}</p>
          ) : (
            <span />
          )}
          {onCreate ? (
            <Button type="button" variant="outline" size="sm" onClick={onCreate}>
              {tr.materialItemCreate}
            </Button>
          ) : null}
        </div>
      ) : null}

      {items.length === 0 ? (
        hasActions ? (
          <p
            className={cn(
              "rounded-md border border-dashed px-3 py-4 text-center",
              typography.bodyMuted
            )}
          >
            {tr.materialItemsEmpty}
          </p>
        ) : null
      ) : (
        <ul className={compact ? "space-y-1.5" : "divide-y rounded-lg border"}>
          {items.map((item) => (
            <li
              key={item.id}
              className={
                compact
                  ? "flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between"
                  : "space-y-0.5 px-4 py-3"
              }
            >
              <div className="min-w-0 space-y-0.5">
                <p className={compact ? typography.emphasis : typography.emphasis}>
                  {item.name}
                </p>
                {item.notes ? (
                  <p className={typography.caption}>{item.notes}</p>
                ) : null}
              </div>
              <span className="flex shrink-0 items-center gap-2 self-start">
                <p
                  className={cn(
                    typography.bodyMuted,
                    compact && "sm:text-right"
                  )}
                >
                  {formatQuantity(item.quantity)} {item.unit}
                </p>
                {onEdit || onDelete ? (
                  <span className="flex gap-1">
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
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
