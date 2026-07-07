import { tr } from "@/lib/i18n/tr";
import type { MaterialItem } from "@/lib/types/database";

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
        <p className="text-xs font-medium text-muted-foreground">{tr.materialItems}</p>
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
              <p className={compact ? "text-sm" : "font-medium"}>{item.name}</p>
              {item.notes ? (
                <p className="text-xs text-muted-foreground">{item.notes}</p>
              ) : null}
            </div>
            <p
              className={
                compact
                  ? "shrink-0 text-sm text-muted-foreground sm:text-right"
                  : "text-sm text-muted-foreground"
              }
            >
              {formatQuantity(item.quantity)} {item.unit}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
