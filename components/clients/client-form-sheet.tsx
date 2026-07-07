"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { saveClientAction } from "@/lib/actions/clients";
import { tr } from "@/lib/i18n/tr";
import type { Client } from "@/lib/types/database";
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

type ClientFormSheetProps = {
  client?: Client;
  projectId?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSaved?: (clientId: string) => void;
};

export function ClientFormSheet({
  client,
  projectId,
  open,
  onOpenChange,
  onSaved,
}: ClientFormSheetProps) {
  const router = useRouter();
  const isEdit = Boolean(client);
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

    const result = await saveClientAction(
      client?.id ?? null,
      {
        name: String(formData.get("name") ?? ""),
        phone: String(formData.get("phone") ?? "") || null,
        email: String(formData.get("email") ?? "") || null,
        notes: String(formData.get("notes") ?? "") || null,
      },
      projectId
    );

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setSheetOpen(false);
    router.refresh();

    if (result.clientId) {
      onSaved?.(result.clientId);
    }
  }

  return (
    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{isEdit ? tr.clientEdit : tr.clientCreate}</SheetTitle>
          <SheetDescription>
            {isEdit ? client?.name : tr.clientCreateHint}
          </SheetDescription>
        </SheetHeader>

        <form
          id="client-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 px-4"
        >
          <div className="space-y-2">
            <Label htmlFor="client-name">{tr.clientName}</Label>
            <Input
              id="client-name"
              name="name"
              required
              defaultValue={client?.name ?? ""}
              disabled={pending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="client-phone">{tr.clientPhone}</Label>
            <Input
              id="client-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder={tr.clientPhonePlaceholder}
              defaultValue={client?.phone ?? ""}
              disabled={pending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="client-email">{tr.clientEmail}</Label>
            <Input
              id="client-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              defaultValue={client?.email ?? ""}
              disabled={pending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="client-notes">{tr.clientNotes}</Label>
            <Textarea
              id="client-notes"
              name="notes"
              rows={3}
              defaultValue={client?.notes ?? ""}
              disabled={pending}
            />
          </div>

          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {tr.clientSaveError}: {error}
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
          <Button type="submit" form="client-form" disabled={pending}>
            {pending ? tr.projectSaving : tr.projectSave}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
