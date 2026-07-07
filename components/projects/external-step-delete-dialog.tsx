"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { deleteExternalStepAction } from "@/lib/actions/external-steps";
import { tr } from "@/lib/i18n/tr";
import type { ExternalStep } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ExternalStepDeleteDialogProps = {
  projectId: string;
  step: ExternalStep;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

function externalStepLabel(step: ExternalStep): string {
  const vendor = tr.externalVendorType[step.vendor_type];
  return step.description ? `${vendor} — ${step.description}` : vendor;
}

export function ExternalStepDeleteDialog({
  projectId,
  step,
  open,
  onOpenChange,
}: ExternalStepDeleteDialogProps) {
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

    const result = await deleteExternalStepAction(projectId, step.id);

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
          <DialogTitle>{tr.externalStepDelete}</DialogTitle>
          <DialogDescription>
            {tr.externalStepDeleteConfirm(externalStepLabel(step))}
          </DialogDescription>
        </DialogHeader>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {tr.externalStepDeleteError}: {error}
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
