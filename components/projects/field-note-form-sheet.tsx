"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { saveFieldNoteAction } from "@/lib/actions/field-notes";
import { tr } from "@/lib/i18n/tr";
import type { FieldNote } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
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

type FieldNoteFormSheetProps = {
  projectId: string;
  note?: FieldNote;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function FieldNoteFormSheet({
  projectId,
  note,
  open,
  onOpenChange,
}: FieldNoteFormSheetProps) {
  const router = useRouter();
  const isEdit = Boolean(note);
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

    const result = await saveFieldNoteAction(projectId, note?.id ?? null, {
      content: String(formData.get("content") ?? ""),
      measurements: String(formData.get("measurements") ?? "") || null,
    });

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
            {isEdit ? tr.fieldNoteEdit : tr.fieldNoteCreate}
          </SheetTitle>
          <SheetDescription>
            {isEdit ? tr.fieldNoteEditHint : tr.fieldNoteCreateHint}
          </SheetDescription>
        </SheetHeader>

        <form
          id="field-note-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 px-4"
        >
          <div className="space-y-2">
            <Label htmlFor="field-note-content">{tr.fieldNoteContent}</Label>
            <Textarea
              id="field-note-content"
              name="content"
              rows={6}
              required
              defaultValue={note?.content ?? ""}
              disabled={pending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="field-note-measurements">
              {tr.fieldNoteMeasurements}
            </Label>
            <Textarea
              id="field-note-measurements"
              name="measurements"
              rows={3}
              defaultValue={note?.measurements ?? ""}
              disabled={pending}
            />
          </div>

          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {tr.fieldNoteSaveError}: {error}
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
          <Button type="submit" form="field-note-form" disabled={pending}>
            {pending ? tr.projectSaving : tr.projectSave}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
