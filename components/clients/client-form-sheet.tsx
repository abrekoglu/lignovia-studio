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
import { typography } from "@/lib/ui/typography";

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
        company_name: String(formData.get("company_name") ?? "") || null,
        tax_id: String(formData.get("tax_id") ?? "") || null,
        billing_address: String(formData.get("billing_address") ?? "") || null,
        shipping_address: String(formData.get("shipping_address") ?? "") || null,
        payment_notes: String(formData.get("payment_notes") ?? "") || null,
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
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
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

          <div className="space-y-4 border-t pt-4">
            <p className={typography.sectionTitle}>{tr.clientCrmSection}</p>

            <div className="space-y-2">
              <Label htmlFor="client-company-name">{tr.clientCompanyName}</Label>
              <Input
                id="client-company-name"
                name="company_name"
                autoComplete="organization"
                defaultValue={client?.company_name ?? ""}
                disabled={pending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="client-tax-id">{tr.clientTaxId}</Label>
              <Input
                id="client-tax-id"
                name="tax_id"
                inputMode="numeric"
                defaultValue={client?.tax_id ?? ""}
                disabled={pending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="client-billing-address">{tr.clientBillingAddress}</Label>
              <Textarea
                id="client-billing-address"
                name="billing_address"
                rows={3}
                autoComplete="billing street-address"
                defaultValue={client?.billing_address ?? ""}
                disabled={pending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="client-shipping-address">{tr.clientShippingAddress}</Label>
              <Textarea
                id="client-shipping-address"
                name="shipping_address"
                rows={3}
                autoComplete="shipping street-address"
                defaultValue={client?.shipping_address ?? ""}
                disabled={pending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="client-payment-notes">{tr.clientPaymentNotes}</Label>
              <Textarea
                id="client-payment-notes"
                name="payment_notes"
                rows={3}
                placeholder={tr.clientPaymentNotesPlaceholder}
                defaultValue={client?.payment_notes ?? ""}
                disabled={pending}
              />
            </div>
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
