"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { deleteProjectItemAction } from "@/lib/actions/project-items";
import { tr } from "@/lib/i18n/tr";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ProjectItemDeleteDialogProps = {
  projectId: string;
  itemId: string;
  itemName: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function ProjectItemDeleteDialog({
  projectId,
  itemId,
  itemName,
  open,
  onOpenChange,
}: ProjectItemDeleteDialogProps) {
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

    const result = await deleteProjectItemAction(projectId, itemId);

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
          <DialogTitle>{tr.projectItemDelete}</DialogTitle>
          <DialogDescription>
            {tr.projectItemDeleteConfirm(itemName)}
          </DialogDescription>
        </DialogHeader>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {tr.projectItemDeleteError}: {error}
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
