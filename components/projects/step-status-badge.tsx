import { tr } from "@/lib/i18n/tr";
import { StatusPill } from "@/lib/ui/status-pill";
import type { BadgeTone } from "@/lib/ui/badge-styles";
import type { StepStatus } from "@/lib/types/database";

const statusTone: Record<StepStatus, BadgeTone> = {
  pending: "neutral",
  in_progress: "warning",
  done: "success",
  skipped: "neutral",
};

type StepStatusBadgeProps = {
  status: StepStatus;
  className?: string;
};

export function StepStatusBadge({ status, className }: StepStatusBadgeProps) {
  return (
    <StatusPill tone={statusTone[status]} className={className}>
      {tr.stepStatus[status]}
    </StatusPill>
  );
}
