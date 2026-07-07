"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { deleteMaterialItemAction } from "@/lib/actions/material-items";
import { tr } from "@/lib/i18n/tr";
import type { MaterialItem } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type MaterialItemDeleteDialogProps = {
  projectId: string;
  item: MaterialItem;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

function formatQuantity(quantity: number): string {
  if (Number.isInteger(quantity)) {
    return String(quantity);
  }

  return quantity.toLocaleString("tr-TR", { maximumFractionDigits: 3 });
}

function materialItemLabel(item: MaterialItem): string {
  return `${item.name} (${formatQuantity(item.quantity)} ${item.unit})`;
}

export function MaterialItemDeleteDialog({
  projectId,
  item,
  open,
  onOpenChange,
}: MaterialItemDeleteDialogProps) {
  const router = useRouter();
  const [internalOpen, setInternalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const isControlled = open !== undefined;
  const dialogOpen = isControlled ? open : internalOpen;

  function setDialogOpen(nextOpen: boolean) {
    if (!isControlled) {
      setInternalOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
    if (!nextOpen) {
      setError(null);
    }
  }

  async function handleDelete() {
    setPending(true);
    setError(null);

    const result = await deleteMaterialItemAction(projectId, item.id);

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setDialogOpen(false);
    router.refresh();
  }

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogContent showCloseButton={!pending}>
        <DialogHeader>
          <DialogTitle>{tr.materialItemDelete}</DialogTitle>
          <DialogDescription>
            {tr.materialItemDeleteConfirm(materialItemLabel(item))}
          </DialogDescription>
        </DialogHeader>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {tr.materialItemDeleteError}: {error}
          </p>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setDialogOpen(false)}
            disabled={pending}
          >
            {tr.projectCancel}
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={pending}
          >
            {pending ? tr.projectDeleting : tr.projectDeleteAction}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
