import type { ProjectItem } from "@/lib/types/database";
import type { QuoteLine } from "@/lib/types/project-spec";

export function createQuoteLineId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `line-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function calculateQuoteLineTotal(line: QuoteLine): number {
  return line.quantity * line.unit_price;
}

export function calculateQuoteTotal(lines: QuoteLine[]): number {
  return lines.reduce((sum, line) => sum + calculateQuoteLineTotal(line), 0);
}

export function seedQuoteLinesFromItems(items: ProjectItem[]): QuoteLine[] {
  return items.map((item) => ({
    id: createQuoteLineId(),
    description: item.name,
    quantity: 1,
    unit_price: 0,
    project_item_id: item.id,
  }));
}

export function normalizeQuoteLines(lines: QuoteLine[]): QuoteLine[] {
  return lines
    .map((line) => ({
      ...line,
      description: line.description.trim(),
      quantity: line.quantity > 0 ? line.quantity : 1,
      unit_price: Number.isFinite(line.unit_price) ? line.unit_price : 0,
    }))
    .filter((line) => line.description.length > 0);
}
