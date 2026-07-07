"use client";

import { Menu } from "@base-ui/react/menu";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { tr } from "@/lib/i18n/tr";
import { cn } from "@/lib/utils";

type RowActionsMenuProps = {
  onEdit?: () => void;
  onDelete?: () => void;
  editLabel?: string;
  deleteLabel?: string;
  className?: string;
};

export function RowActionsMenu({
  onEdit,
  onDelete,
  editLabel = tr.projectItemEdit,
  deleteLabel = tr.projectDeleteAction,
  className,
}: RowActionsMenuProps) {
  if (!onEdit && !onDelete) {
    return null;
  }

  return (
    <Menu.Root>
      <Menu.Trigger
        className={cn(
          "inline-flex size-6 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-muted/40 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
          className
        )}
        aria-label={tr.rowActions}
      >
        <MoreHorizontal className="size-4" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" sideOffset={4}>
          <Menu.Popup className="z-50 min-w-36 rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10">
            {onEdit ? (
              <Menu.Item
                className="flex w-full cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground"
                onClick={onEdit}
              >
                <Pencil className="size-3.5" />
                {editLabel}
              </Menu.Item>
            ) : null}
            {onDelete ? (
              <Menu.Item
                className="flex w-full cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm text-destructive outline-hidden select-none focus:bg-destructive/10"
                onClick={onDelete}
              >
                <Trash2 className="size-3.5" />
                {deleteLabel}
              </Menu.Item>
            ) : null}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
