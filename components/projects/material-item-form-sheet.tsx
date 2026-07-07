"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { saveMaterialItemAction } from "@/lib/actions/material-items";
import { tr } from "@/lib/i18n/tr";
import type { MaterialItem } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";

type MaterialItemFormSheetProps = {
  projectId: string;
  projectItemId: string | null;
  item?: MaterialItem;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function MaterialItemFormSheet({
  projectId,
  projectItemId,
  item,
  open,
  onOpenChange,
}: MaterialItemFormSheetProps) {
  const router = useRouter();
  const isEdit = Boolean(item);
  const [internalOpen, setInternalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const isControlled = open !== undefined;
  const sheetOpen = isControlled ? open : internalOpen;

  function setSheetOpen(nextOpen: boolean) {
    if (!isControlled) {
      setInternalOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
    if (!nextOpen) {
      setError(null);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const formData = new FormData(event.currentTarget);

    const result = await saveMaterialItemAction(
      projectId,
      projectItemId,
      item?.id ?? null,
      {
        name: String(formData.get("name") ?? ""),
        quantity: Number(formData.get("quantity")),
        unit: String(formData.get("unit") ?? ""),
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
            {isEdit ? tr.materialItemEdit : tr.materialItemCreate}
          </SheetTitle>
          <SheetDescription>
            {isEdit
              ? item!.name
              : projectItemId
                ? tr.materialItemCreatePartHint
                : tr.materialItemCreateProjectHint}
          </SheetDescription>
        </SheetHeader>

        <form
          id="material-item-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 px-4"
        >
          <div className="space-y-2">
            <Label htmlFor="material-item-name">{tr.materialItemName}</Label>
            <Input
              id="material-item-name"
              name="name"
              required
              defaultValue={item?.name ?? ""}
              disabled={pending}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="material-item-quantity">{tr.materialItemQuantity}</Label>
              <Input
                id="material-item-quantity"
                name="quantity"
                type="number"
                inputMode="decimal"
                step="0.001"
                min="0.001"
                required
                defaultValue={item?.quantity ?? 1}
                disabled={pending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="material-item-unit">{tr.materialItemUnit}</Label>
              <Input
                id="material-item-unit"
                name="unit"
                required
                defaultValue={item?.unit ?? "adet"}
                disabled={pending}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="material-item-notes">{tr.materialItemNotes}</Label>
            <Textarea
              id="material-item-notes"
              name="notes"
              rows={4}
              defaultValue={item?.notes ?? ""}
              disabled={pending}
            />
          </div>

          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {tr.materialItemSaveError}: {error}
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
          <Button type="submit" form="material-item-form" disabled={pending}>
            {pending ? tr.projectSaving : tr.projectSave}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
