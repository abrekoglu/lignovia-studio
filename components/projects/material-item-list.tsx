"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DataRow } from "@/lib/ui/data-row";
import { EmptyState } from "@/lib/ui/empty-state";
import { formatMaterialListText } from "@/lib/format/material-list";
import { formatQuantity } from "@/lib/format/quantity";
import { tr } from "@/lib/i18n/tr";
import { listSurface, listSurfaceDivider } from "@/lib/ui/surface-styles";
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
    <div className={compact ? "space-y-2" : "space-y-2"}>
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
          <EmptyState compact>{tr.materialItemsEmpty}</EmptyState>
        ) : null
      ) : (
        <ul
          className={
            compact
              ? "space-y-1"
              : cn(listSurface, listSurfaceDivider)
          }
        >
          {items.map((item) => (
            <DataRow
              key={item.id}
              as="li"
              className={compact ? "rounded-md px-0 py-2 hover:bg-muted/30" : undefined}
              trailing={
                <>
                  <p className={typography.bodyMuted}>
                    {formatQuantity(item.quantity)} {item.unit}
                  </p>
                  <RowActionsMenu
                    onEdit={onEdit ? () => onEdit(item) : undefined}
                    onDelete={onDelete ? () => onDelete(item) : undefined}
                    editLabel={tr.projectItemEdit}
                    deleteLabel={tr.projectDeleteAction}
                  />
                </>
              }
            >
              <div className="space-y-0.5">
                <p className={typography.emphasis}>{item.name}</p>
                {item.notes ? (
                  <p className={typography.caption}>{item.notes}</p>
                ) : null}
              </div>
            </DataRow>
          ))}
        </ul>
      )}
    </div>
  );
}
