"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatMaterialListText } from "@/lib/format/material-list";
import { formatQuantity } from "@/lib/format/quantity";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { MaterialItem } from "@/lib/types/database";
import { cn } from "@/lib/utils";

import { RowActionsMenu } from "./row-actions-menu";

type MaterialItemListProps = {
  items: MaterialItem[];
  compact?: boolean;
  onCreate?: () => void;
  onEdit?: (item: MaterialItem) => void;
  onDelete?: (item: MaterialItem) => void;
};

export function MaterialItemList({
  items,
  compact = false,
  onCreate,
  onEdit,
  onDelete,
}: MaterialItemListProps) {
  const hasActions = Boolean(onCreate || onEdit || onDelete);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (items.length === 0) {
      return;
    }

    try {
      await navigator.clipboard.writeText(formatMaterialListText(items));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (items.length === 0 && !hasActions) {
    return null;
  }

  return (
    <div className={compact ? "space-y-2 pt-1" : "space-y-2"}>
      {compact || onCreate || items.length > 0 ? (
        <div className="flex items-center justify-between gap-2">
          {compact ? (
            <p className={typography.subsectionLabel}>{tr.materialItems}</p>
          ) : (
            <span />
          )}
          <span className="flex shrink-0 items-center gap-1">
            {items.length > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleCopy()}
              >
                {copied ? (
                  <Check className="size-3.5" />
                ) : (
                  <Copy className="size-3.5" />
                )}
                {copied ? tr.materialCopied : tr.materialCopy}
              </Button>
            ) : null}
            {onCreate ? (
              <Button type="button" variant="outline" size="sm" onClick={onCreate}>
                {tr.materialItemCreate}
              </Button>
            ) : null}
          </span>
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
                <p className={typography.emphasis}>{item.name}</p>
                {item.notes ? (
                  <p className={typography.caption}>{item.notes}</p>
                ) : null}
              </div>
              <span className="flex shrink-0 items-center gap-1 self-start">
                <p
                  className={cn(
                    typography.bodyMuted,
                    compact && "sm:text-right"
                  )}
                >
                  {formatQuantity(item.quantity)} {item.unit}
                </p>
                <RowActionsMenu
                  onEdit={onEdit ? () => onEdit(item) : undefined}
                  onDelete={onDelete ? () => onDelete(item) : undefined}
                  editLabel={tr.projectItemEdit}
                  deleteLabel={tr.projectDeleteAction}
                />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
