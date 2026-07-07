import { formatQuantity } from "@/lib/format/quantity";
import type { MaterialItem } from "@/lib/types/database";

export function formatMaterialListText(items: MaterialItem[]): string {
  return items
    .map((item) => `${item.name} — ${formatQuantity(item.quantity)} ${item.unit}`)
    .join("\n");
}
