"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { updateExternalStepStatusAction } from "@/lib/actions/external-steps";
import { tr } from "@/lib/i18n/tr";
import {
  EXTERNAL_STEP_STATUSES,
  type ExternalStep,
  type ExternalStepStatus,
} from "@/lib/types/database";
import { cn } from "@/lib/utils";

import { ExternalStepStatusBadge } from "./external-step-status-badge";

type ExternalStepStatusSelectProps = {
  projectId: string;
  step: ExternalStep;
  className?: string;
};

export function ExternalStepStatusSelect({
  projectId,
  step,
  className,
}: ExternalStepStatusSelectProps) {
  const router = useRouter();
  const [status, setStatus] = useState<ExternalStepStatus>(step.status);
  const [pending, setPending] = useState(false);

  async function handleStatusChange(nextStatus: ExternalStepStatus | null) {
    if (!nextStatus || nextStatus === status || pending) {
      return;
    }

    const previous = status;
    setStatus(nextStatus);
    setPending(true);

    const result = await updateExternalStepStatusAction(
      projectId,
      step.id,
      nextStatus
    );

    setPending(false);

    if (result.error) {
      setStatus(previous);
      return;
    }

    router.refresh();
  }

  return (
    <Select
      value={status}
      onValueChange={(value) => {
        if (value) {
          void handleStatusChange(value as ExternalStepStatus);
        }
      }}
      disabled={pending}
    >
      <SelectTrigger
        size="sm"
        className={cn("h-auto border-0 bg-transparent p-0 shadow-none", className)}
        aria-label={tr.projectStatus}
      >
        <ExternalStepStatusBadge status={status} />
      </SelectTrigger>
      <SelectContent align="end">
        {EXTERNAL_STEP_STATUSES.map((stepStatus) => (
          <SelectItem key={stepStatus} value={stepStatus}>
            {tr.externalStepStatus[stepStatus]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
