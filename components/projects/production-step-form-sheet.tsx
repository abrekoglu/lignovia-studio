"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { saveProductionStepAction } from "@/lib/actions/production-steps";
import { tr } from "@/lib/i18n/tr";
import type { ProductionStep } from "@/lib/types/database";
import { STEP_STATUSES, type StepStatus } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";

type ProductionStepFormSheetProps = {
  projectId: string;
  projectItemId: string;
  step?: ProductionStep;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function ProductionStepFormSheet({
  projectId,
  projectItemId,
  step,
  open,
  onOpenChange,
}: ProductionStepFormSheetProps) {
  const router = useRouter();
  const isEdit = Boolean(step);
  const [internalOpen, setInternalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<StepStatus>(step?.status ?? "pending");

  const isControlled = open !== undefined;
  const sheetOpen = isControlled ? open : internalOpen;

  function setSheetOpen(nextOpen: boolean) {
    if (!isControlled) {
      setInternalOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
    if (!nextOpen) {
      setError(null);
    } else if (step) {
      setStatus(step.status);
    } else {
      setStatus("pending");
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const formData = new FormData(event.currentTarget);

    const result = await saveProductionStepAction(
      projectId,
      projectItemId,
      step?.id ?? null,
      {
        name: String(formData.get("name") ?? ""),
        status,
        notes: String(formData.get("notes") ?? "") || null,
      }
    );

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setSheetOpen(false);
    router.refresh();
  }

  return (
    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            {isEdit ? tr.productionStepEdit : tr.productionStepCreate}
          </SheetTitle>
          <SheetDescription>
            {isEdit ? step?.name : tr.productionSteps}
          </SheetDescription>
        </SheetHeader>

        <form
          id="production-step-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 px-4"
        >
          <div className="space-y-2">
            <Label htmlFor="production-step-name">{tr.productionStepName}</Label>
            <Input
              id="production-step-name"
              name="name"
              required
              defaultValue={step?.name ?? ""}
              disabled={pending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="production-step-status">{tr.projectStatus}</Label>
            <Select
              value={status}
              onValueChange={(value) => {
                if (value) setStatus(value as StepStatus);
              }}
              disabled={pending}
            >
              <SelectTrigger id="production-step-status" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STEP_STATUSES.map((stepStatus) => (
                  <SelectItem key={stepStatus} value={stepStatus}>
                    {tr.stepStatus[stepStatus]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="production-step-notes">{tr.productionStepNotes}</Label>
            <Textarea
              id="production-step-notes"
              name="notes"
              rows={4}
              defaultValue={step?.notes ?? ""}
              disabled={pending}
            />
          </div>

          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {tr.productionStepSaveError}: {error}
            </p>
          ) : null}
        </form>

        <SheetFooter className="flex-row justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setSheetOpen(false)}
            disabled={pending}
          >
            {tr.projectCancel}
          </Button>
          <Button type="submit" form="production-step-form" disabled={pending}>
            {pending ? tr.projectSaving : tr.projectSave}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
