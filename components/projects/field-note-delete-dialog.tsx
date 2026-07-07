"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { deleteFieldNoteAction } from "@/lib/actions/field-notes";
import { tr } from "@/lib/i18n/tr";
import type { FieldNote } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type FieldNoteDeleteDialogProps = {
  projectId: string;
  note: FieldNote;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

function fieldNotePreview(content: string, maxLength = 60): string {
  const oneLine = content.replace(/\s+/g, " ").trim();
  if (oneLine.length <= maxLength) {
    return oneLine;
  }
  return `${oneLine.slice(0, maxLength)}…`;
}

export function FieldNoteDeleteDialog({
  projectId,
  note,
  open,
  onOpenChange,
}: FieldNoteDeleteDialogProps) {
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

    const result = await deleteFieldNoteAction(projectId, note.id);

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
          <DialogTitle>{tr.fieldNoteDelete}</DialogTitle>
          <DialogDescription>
            {tr.fieldNoteDeleteConfirm(fieldNotePreview(note.content))}
          </DialogDescription>
        </DialogHeader>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {tr.fieldNoteDeleteError}: {error}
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
