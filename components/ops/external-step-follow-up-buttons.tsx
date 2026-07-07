"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  markExternalReceivedAction,
  postponeExternalFollowUpAction,
} from "@/lib/actions/ops-follow-up";
import { tr } from "@/lib/i18n/tr";
import { shouldScheduleFollowUp } from "@/lib/ops/follow-up-utils";
import type { ExternalStep } from "@/lib/types/database";

type ExternalStepFollowUpButtonsProps = {
  projectId: string;
  step: ExternalStep;
  size?: "sm" | "default";
};

export function ExternalStepFollowUpButtons({
  projectId,
  step,
  size = "sm",
}: ExternalStepFollowUpButtonsProps) {
  const router = useRouter();
  const [pending, setPending] = useState<"received" | "postpone" | null>(null);

  if (!shouldScheduleFollowUp(step.status)) {
    return null;
  }

  async function handleReceived() {
    if (pending) {
      return;
    }

    setPending("received");
    const result = await markExternalReceivedAction(projectId, step.id);
    setPending(null);

    if (!result.error) {
      router.refresh();
    }
  }

  async function handlePostpone() {
    if (pending) {
      return;
    }

    setPending("postpone");
    const result = await postponeExternalFollowUpAction(projectId, step.id);
    setPending(null);

    if (!result.error) {
      router.refresh();
    }
  }

  return (
    <span className="flex shrink-0 flex-wrap items-center gap-1">
      <Button
        type="button"
        variant="outline"
        size={size}
        disabled={pending !== null}
        onClick={() => void handleReceived()}
      >
        {tr.opsFollowUpReceived}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size={size}
        disabled={pending !== null}
        onClick={() => void handlePostpone()}
      >
        {tr.opsFollowUpPostpone}
      </Button>
    </span>
  );
}
