"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { DataRow } from "@/lib/ui/data-row";
import { EmptyState } from "@/lib/ui/empty-state";
import type { AggregatedMaterial } from "@/lib/db/shopping-list";
import { formatShoppingListText } from "@/lib/format/shopping-list";
import { formatQuantity } from "@/lib/format/quantity";
import { tr } from "@/lib/i18n/tr";
import { listSurface, listSurfaceDivider } from "@/lib/ui/surface-styles";
import { typography } from "@/lib/ui/typography";
import { cn } from "@/lib/utils";

type ShoppingListPanelProps = {
  items: AggregatedMaterial[];
  compact?: boolean;
  viewAllHref?: string;
};

export function ShoppingListPanel({
  items,
  compact = false,
  viewAllHref,
}: ShoppingListPanelProps) {
  const [copied, setCopied] = useState(false);
  const displayItems = compact ? items.slice(0, 6) : items;

  async function handleCopy() {
    if (items.length === 0) {
      return;
    }

    try {
      await navigator.clipboard.writeText(formatShoppingListText(items));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (items.length === 0) {
    return <EmptyState compact>{tr.shoppingListEmpty}</EmptyState>;
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={typography.caption}>{tr.shoppingListHint}</p>
        <span className="flex shrink-0 items-center gap-1">
          <Button type="button" variant="outline" size="sm" onClick={() => void handleCopy()}>
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? tr.materialCopied : tr.shoppingListCopy}
          </Button>
          {compact && viewAllHref && items.length > displayItems.length ? (
            <Link
              href={viewAllHref}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              {tr.shoppingListViewAll}
            </Link>
          ) : null}
        </span>
      </div>

      <ul className={cn(listSurface, listSurfaceDivider)}>
        {displayItems.map((item) => (
          <DataRow key={`${item.name}-${item.unit}`} as="li">
            <div className="space-y-0.5">
              <p className={typography.emphasis}>
                {item.name} — {formatQuantity(item.quantity)} {item.unit}
              </p>
              {item.projectTitles.length > 0 ? (
                <p className={typography.caption}>
                  {item.projectTitles.join(" · ")}
                </p>
              ) : null}
            </div>
          </DataRow>
        ))}
      </ul>

      {compact && items.length > displayItems.length ? (
        <p className={typography.caption}>
          {tr.shoppingListMore(items.length - displayItems.length)}
        </p>
      ) : null}
    </div>
  );
}
