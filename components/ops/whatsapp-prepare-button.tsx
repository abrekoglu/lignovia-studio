"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  buildExternalStepWhatsAppHref,
  buildFollowUpMessage,
} from "@/lib/ops/whatsapp-messages";
import { tr } from "@/lib/i18n/tr";
import { shouldScheduleFollowUp } from "@/lib/ops/follow-up-utils";
import type { ExternalStep } from "@/lib/types/database";
import { cn } from "@/lib/utils";

type WhatsAppPrepareButtonProps = {
  step: ExternalStep;
  componentName: string;
  size?: "sm" | "default";
};

export function WhatsAppPrepareButton({
  step,
  componentName,
  size = "sm",
}: WhatsAppPrepareButtonProps) {
  const [copied, setCopied] = useState(false);

  if (!shouldScheduleFollowUp(step.status)) {
    return null;
  }

  const message = buildFollowUpMessage(componentName, step.vendor_type);
  const href = buildExternalStepWhatsAppHref(step.vendor_type, componentName);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <span className="flex shrink-0 items-center gap-1">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(buttonVariants({ variant: "outline", size }))}
      >
        <MessageCircle className="size-3.5" />
        {tr.opsWhatsAppPrepare}
      </a>
      <Button type="button" variant="ghost" size={size} onClick={() => void handleCopy()}>
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        <span className="sr-only">{tr.opsWhatsAppCopy}</span>
      </Button>
    </span>
  );
}
