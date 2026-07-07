import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { MaterialItem } from "@/lib/types/database";
import { cn } from "@/lib/utils";

type MaterialItemListProps = {
  items: MaterialItem[];
  compact?: boolean;
};

function formatQuantity(quantity: number): string {
  if (Number.isInteger(quantity)) {
    return String(quantity);
  }

  return quantity.toLocaleString("tr-TR", { maximumFractionDigits: 3 });
}

export function MaterialItemList({ items, compact = false }: MaterialItemListProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className={compact ? "space-y-2 pt-1" : "space-y-2"}>
      {!compact ? null : (
        <p className={typography.subsectionLabel}>{tr.materialItems}</p>
      )}
      <ul className={compact ? "space-y-1.5" : "divide-y rounded-lg border"}>
        {items.map((item) => (
          <li
            key={item.id}
            className={
              compact
                ? "flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between"
                : "space-y-0.5 px-4 py-3"
            }
          >
            <div className="min-w-0 space-y-0.5">
              <p className={compact ? typography.body : typography.emphasis}>
                {item.name}
              </p>
              {item.notes ? (
                <p className={typography.caption}>{item.notes}</p>
              ) : null}
            </div>
            <p
              className={cn(
                typography.bodyMuted,
                compact && "shrink-0 sm:text-right"
              )}
            >
              {formatQuantity(item.quantity)} {item.unit}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
