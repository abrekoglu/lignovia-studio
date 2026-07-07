function digitsOnly(phone: string): string {
  return phone.replace(/\D/g, "");
}

/** E.164-style digits for tel: and wa.me (Turkey: leading 0 → 90). */
export function normalizePhoneDigits(phone: string): string | null {
  const digits = digitsOnly(phone);
  if (!digits) {
    return null;
  }

  if (digits.startsWith("90") && digits.length >= 12) {
    return digits;
  }

  if (digits.startsWith("0") && digits.length >= 10) {
    return `90${digits.slice(1)}`;
  }

  if (digits.length >= 10) {
    return digits;
  }

  return null;
}

export function telHref(phone: string): string {
  const digits = normalizePhoneDigits(phone);
  return digits ? `tel:+${digits}` : `tel:${phone.trim()}`;
}

export function whatsAppHref(phone: string): string {
  const digits = normalizePhoneDigits(phone);
  return digits ? `https://wa.me/${digits}` : `https://wa.me/${digitsOnly(phone)}`;
}

export function formatPhoneDisplay(phone: string): string {
  return phone.trim();
}
