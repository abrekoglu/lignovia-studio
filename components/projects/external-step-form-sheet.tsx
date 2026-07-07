"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { saveExternalStepAction } from "@/lib/actions/external-steps";
import { tr } from "@/lib/i18n/tr";
import type { ExternalStep } from "@/lib/types/database";
import {
  EXTERNAL_STEP_STATUSES,
  EXTERNAL_VENDOR_TYPES,
  type ExternalStepStatus,
  type ExternalVendorType,
} from "@/lib/types/database";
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

type ExternalStepFormSheetProps = {
  projectId: string;
  projectItemId: string;
  step?: ExternalStep;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function ExternalStepFormSheet({
  projectId,
  projectItemId,
  step,
  open,
  onOpenChange,
}: ExternalStepFormSheetProps) {
  const router = useRouter();
  const isEdit = Boolean(step);
  const [internalOpen, setInternalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [vendorType, setVendorType] = useState<ExternalVendorType>(
    step?.vendor_type ?? "ebatci"
  );
  const [status, setStatus] = useState<ExternalStepStatus>(step?.status ?? "pending");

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
      setVendorType(step.vendor_type);
      setStatus(step.status);
    } else {
      setVendorType("ebatci");
      setStatus("pending");
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const formData = new FormData(event.currentTarget);

    const result = await saveExternalStepAction(
      projectId,
      projectItemId,
      step?.id ?? null,
      {
        vendor_type: vendorType,
        description: String(formData.get("description") ?? "") || null,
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
            {isEdit ? tr.externalStepEdit : tr.externalStepCreate}
          </SheetTitle>
          <SheetDescription>
            {isEdit
              ? tr.externalVendorType[step!.vendor_type]
              : tr.externalSteps}
          </SheetDescription>
        </SheetHeader>

        <form
          id="external-step-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 px-4"
        >
          <div className="space-y-2">
            <Label htmlFor="external-step-vendor">{tr.externalStepVendor}</Label>
            <Select
              value={vendorType}
              onValueChange={(value) => {
                if (value) setVendorType(value as ExternalVendorType);
              }}
              disabled={pending}
            >
              <SelectTrigger id="external-step-vendor" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EXTERNAL_VENDOR_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {tr.externalVendorType[type]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="external-step-description">{tr.externalStepDescription}</Label>
            <Input
              id="external-step-description"
              name="description"
              defaultValue={step?.description ?? ""}
              disabled={pending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="external-step-status">{tr.projectStatus}</Label>
            <Select
              value={status}
              onValueChange={(value) => {
                if (value) setStatus(value as ExternalStepStatus);
              }}
              disabled={pending}
            >
              <SelectTrigger id="external-step-status" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EXTERNAL_STEP_STATUSES.map((stepStatus) => (
                  <SelectItem key={stepStatus} value={stepStatus}>
                    {tr.externalStepStatus[stepStatus]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="external-step-notes">{tr.externalStepNotes}</Label>
            <Textarea
              id="external-step-notes"
              name="notes"
              rows={4}
              defaultValue={step?.notes ?? ""}
              disabled={pending}
            />
          </div>

          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {tr.externalStepSaveError}: {error}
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
          <Button type="submit" form="external-step-form" disabled={pending}>
            {pending ? tr.projectSaving : tr.projectSave}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
