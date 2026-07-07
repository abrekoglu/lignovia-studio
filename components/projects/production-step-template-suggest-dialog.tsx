"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { applyProductionStepTemplateBulkAction } from "@/lib/actions/production-steps";
import { tr } from "@/lib/i18n/tr";
import {
  DEFAULT_PRODUCTION_STEP_TEMPLATE_ID,
  PRODUCTION_STEP_TEMPLATES,
  getProductionStepTemplate,
} from "@/lib/production-step-templates";
import { typography } from "@/lib/ui/typography";
import type { ProjectItem } from "@/lib/types/database";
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

type ProductionStepTemplateSuggestDialogProps = {
  projectId: string;
  itemsWithoutSteps: Pick<ProjectItem, "id" | "name">[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ProductionStepTemplateSuggestDialog({
  projectId,
  itemsWithoutSteps,
  open,
  onOpenChange,
}: ProductionStepTemplateSuggestDialogProps) {
  const router = useRouter();
  const [templateId, setTemplateId] = useState(DEFAULT_PRODUCTION_STEP_TEMPLATE_ID);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const selectedTemplate =
    getProductionStepTemplate(templateId) ?? PRODUCTION_STEP_TEMPLATES[0];

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen);
    if (!nextOpen) {
      setError(null);
      setTemplateId(DEFAULT_PRODUCTION_STEP_TEMPLATE_ID);
    }
  }

  async function handleApply() {
    setPending(true);
    setError(null);

    const result = await applyProductionStepTemplateBulkAction(
      projectId,
      itemsWithoutSteps.map((item) => item.id),
      templateId
    );

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    handleOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent showCloseButton={!pending} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{tr.productionStepTemplateSuggestTitle}</DialogTitle>
          <DialogDescription>
            {itemsWithoutSteps.length === 0
              ? tr.productionStepTemplateSuggestEmpty
              : tr.productionStepTemplateSuggestDescription}
          </DialogDescription>
        </DialogHeader>

        {itemsWithoutSteps.length > 0 ? (
          <div className="space-y-4">
            <p className={typography.bodyMuted}>
              {tr.productionStepTemplateSuggestItems(itemsWithoutSteps.length)}
            </p>
            <ul className="space-y-1">
              {itemsWithoutSteps.map((item) => (
                <li key={item.id} className={typography.body}>
                  {item.name}
                </li>
              ))}
            </ul>

            <div className="space-y-2">
              <Label htmlFor="suggest-template-select">{tr.productionStepTemplateSelect}</Label>
              <Select
                value={templateId}
                onValueChange={(value) => {
                  if (value) setTemplateId(value);
                }}
                disabled={pending}
              >
                <SelectTrigger id="suggest-template-select" className="w-full">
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
          </div>
        ) : null}

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {tr.productionStepTemplateApplyError}: {error}
          </p>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={pending}
          >
            {tr.productionStepTemplateSuggestLater}
          </Button>
          {itemsWithoutSteps.length > 0 ? (
            <Button type="button" onClick={() => void handleApply()} disabled={pending}>
              {pending ? tr.projectSaving : tr.productionStepTemplateSuggestApply}
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
