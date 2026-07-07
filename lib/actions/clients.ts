"use server";

import { revalidatePath } from "next/cache";

import {
  createClientRecord,
  updateClientRecord,
  type ClientWriteInput,
} from "@/lib/db/clients";

export type ClientActionResult = {
  error: string | null;
  clientId?: string;
};

function parseClientInput(raw: ClientWriteInput): {
  input: ClientWriteInput | null;
  error: string | null;
} {
  const name = raw.name.trim();
  if (!name) {
    return { input: null, error: "Müşteri adı gerekli." };
  }

  const phone = raw.phone?.trim() || null;
  const email = raw.email?.trim() || null;
  const notes = raw.notes?.trim() || null;
  const company_name = raw.company_name?.trim() || null;
  const tax_id = raw.tax_id?.trim() || null;
  const billing_address = raw.billing_address?.trim() || null;
  const shipping_address = raw.shipping_address?.trim() || null;
  const payment_notes = raw.payment_notes?.trim() || null;

  if (email && !email.includes("@")) {
    return { input: null, error: "Geçerli bir e-posta girin." };
  }

  return {
    input: {
      name,
      phone,
      email,
      notes,
      company_name,
      tax_id,
      billing_address,
      shipping_address,
      payment_notes,
    },
    error: null,
  };
}

export async function saveClientAction(
  clientId: string | null,
  raw: ClientWriteInput,
  projectId?: string
): Promise<ClientActionResult> {
  const parsed = parseClientInput(raw);
  if (parsed.error || !parsed.input) {
    return { error: parsed.error };
  }

  const result = clientId
    ? await updateClientRecord(clientId, parsed.input)
    : await createClientRecord(parsed.input);

  if (result.error || !result.data) {
    return { error: result.error ?? "Müşteri kaydedilemedi." };
  }

  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/calendar");
  if (projectId) {
    revalidatePath(`/projects/${projectId}`);
  }

  return { error: null, clientId: result.data.id };
}
