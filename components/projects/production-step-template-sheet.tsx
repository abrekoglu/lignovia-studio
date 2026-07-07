"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { applyProductionStepTemplateAction } from "@/lib/actions/production-steps";
import { tr } from "@/lib/i18n/tr";
import {
  DEFAULT_PRODUCTION_STEP_TEMPLATE_ID,
  PRODUCTION_STEP_TEMPLATES,
  getProductionStepTemplate,
} from "@/lib/production-step-templates";
import { typography } from "@/lib/ui/typography";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

type ProductionStepTemplateSheetProps = {
  projectId: string;
  projectItemId: string;
  existingStepCount: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function ProductionStepTemplateSheet({
  projectId,
  projectItemId,
  existingStepCount,
  open,
  onOpenChange,
}: ProductionStepTemplateSheetProps) {
  const router = useRouter();
  const [internalOpen, setInternalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [templateId, setTemplateId] = useState(DEFAULT_PRODUCTION_STEP_TEMPLATE_ID);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const isControlled = open !== undefined;
  const sheetOpen = isControlled ? open : internalOpen;
  const selectedTemplate =
    getProductionStepTemplate(templateId) ?? PRODUCTION_STEP_TEMPLATES[0];

  function setSheetOpen(nextOpen: boolean) {
    if (!isControlled) {
      setInternalOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
    if (!nextOpen) {
      setError(null);
      setConfirmOpen(false);
      setTemplateId(DEFAULT_PRODUCTION_STEP_TEMPLATE_ID);
    }
  }

  async function applyTemplate() {
    setPending(true);
    setError(null);

    const result = await applyProductionStepTemplateAction(
      projectId,
      projectItemId,
      templateId
    );

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setConfirmOpen(false);
    setSheetOpen(false);
    router.refresh();
  }

  function handleApplyClick() {
    if (existingStepCount > 0) {
      setConfirmOpen(true);
      return;
    }

    void applyTemplate();
  }

  return (
    <>
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{tr.productionStepTemplateTitle}</SheetTitle>
            <SheetDescription>{tr.productionStepTemplateHint}</SheetDescription>
          </SheetHeader>

          <div className="flex flex-col gap-4 px-4">
            <div className="space-y-2">
              <Label htmlFor="production-step-template-select">
                {tr.productionStepTemplateSelect}
              </Label>
              <Select
                value={templateId}
                onValueChange={(value) => {
                  if (value) setTemplateId(value);
                }}
                disabled={pending}
              >
                <SelectTrigger id="production-step-template-select" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRODUCTION_STEP_TEMPLATES.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className={typography.caption}>{selectedTemplate.description}</p>
            </div>

            <div className="space-y-2">
              <p className={typography.subsectionLabel}>{tr.productionStepTemplatePreview}</p>
              <ol className="list-decimal space-y-1 pl-5">
                {selectedTemplate.steps.map((step) => (
                  <li key={step.name} className={typography.body}>
                    {step.name}
                  </li>
                ))}
              </ol>
            </div>

            {error ? (
              <p className="text-sm text-destructive" role="alert">
                {tr.productionStepTemplateApplyError}: {error}
              </p>
            ) : null}
          </div>

          <SheetFooter className="flex-row justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSheetOpen(false)}
              disabled={pending}
            >
              {tr.projectCancel}
            </Button>
            <Button type="button" onClick={handleApplyClick} disabled={pending}>
              {pending ? tr.projectSaving : tr.productionStepTemplateApply}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent showCloseButton={!pending}>
          <DialogHeader>
            <DialogTitle>{tr.productionStepTemplateApply}</DialogTitle>
            <DialogDescription>
              {tr.productionStepTemplateAppendConfirm}
            </DialogDescription>
          </DialogHeader>

          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {tr.productionStepTemplateApplyError}: {error}
            </p>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmOpen(false)}
              disabled={pending}
            >
              {tr.projectCancel}
            </Button>
            <Button type="button" onClick={() => void applyTemplate()} disabled={pending}>
              {pending ? tr.projectSaving : tr.productionStepTemplateApply}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
