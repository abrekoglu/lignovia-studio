"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { updateProductionStepStatusAction } from "@/lib/actions/production-steps";
import { tr } from "@/lib/i18n/tr";
import { STEP_STATUSES, type ProductionStep, type StepStatus } from "@/lib/types/database";
import { cn } from "@/lib/utils";

import { StepStatusBadge } from "./step-status-badge";

type StepStatusSelectProps = {
  projectId: string;
  step: ProductionStep;
  className?: string;
};

export function StepStatusSelect({ projectId, step, className }: StepStatusSelectProps) {
  const router = useRouter();
  const [status, setStatus] = useState<StepStatus>(step.status);
  const [pending, setPending] = useState(false);

  async function handleStatusChange(nextStatus: StepStatus | null) {
    if (!nextStatus || nextStatus === status || pending) {
      return;
    }

    const previous = status;
    setStatus(nextStatus);
    setPending(true);

    const result = await updateProductionStepStatusAction(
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
          void handleStatusChange(value as StepStatus);
        }
      }}
      disabled={pending}
    >
      <SelectTrigger
        size="sm"
        className={cn("h-auto border-0 bg-transparent p-0 shadow-none", className)}
        aria-label={tr.projectStatus}
      >
        <StepStatusBadge status={status} />
      </SelectTrigger>
      <SelectContent align="end">
        {STEP_STATUSES.map((stepStatus) => (
          <SelectItem key={stepStatus} value={stepStatus}>
            {tr.stepStatus[stepStatus]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
