import {
  formatPhoneDisplay,
  telHref,
  whatsAppHref,
} from "@/lib/format/phone";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import { cn } from "@/lib/utils";

type ClientPhoneLinksProps = {
  phone: string | null;
  className?: string;
};

export function ClientPhoneLinks({ phone, className }: ClientPhoneLinksProps) {
  if (!phone?.trim()) {
    return null;
  }

  const display = formatPhoneDisplay(phone);

  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", className)}>
      <span className={typography.bodyMuted}>{display}</span>
      <span className="flex flex-wrap gap-2">
        <a
          href={telHref(phone)}
          className={cn(typography.body, "text-primary underline-offset-4 hover:underline")}
        >
          {tr.clientPhoneCall}
        </a>
        <a
          href={whatsAppHref(phone)}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(typography.body, "text-primary underline-offset-4 hover:underline")}
        >
          {tr.clientPhoneWhatsApp}
        </a>
      </span>
    </div>
  );
}
