import { normalizePhoneDigits } from "@/lib/format/phone";
import { tr } from "@/lib/i18n/tr";
import type { ExternalVendorType } from "@/lib/types/database";

import { getVendorContact } from "./vendor-contacts";

export function buildFollowUpMessage(
  componentName: string,
  vendorType: ExternalVendorType
): string {
  const vendorLabel = tr.externalVendorType[vendorType].toLowerCase();
  const label = componentName.trim() || "iş";
  return `Merhaba, ${label} ${vendorLabel} ne durumda? — Lignovia`;
}

export function whatsAppMessageHref(phone: string, message: string): string {
  const digits = normalizePhoneDigits(phone);
  const base = digits ? `https://wa.me/${digits}` : `https://wa.me/${phone}`;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function buildExternalStepWhatsAppHref(
  vendorType: ExternalVendorType,
  componentName: string
): string {
  const contact = getVendorContact(vendorType);
  const message = buildFollowUpMessage(componentName, vendorType);
  return whatsAppMessageHref(contact.phone, message);
}
