import { formatQuantity } from "@/lib/format/quantity";
import type { AggregatedMaterial } from "@/lib/db/shopping-list";

export function formatShoppingListText(items: AggregatedMaterial[]): string {
  return items
    .map((item) => {
      const projects =
        item.projectTitles.length > 0 ? ` (${item.projectTitles.join(", ")})` : "";
      return `${item.name} — ${formatQuantity(item.quantity)} ${item.unit}${projects}`;
    })
    .join("\n");
}
