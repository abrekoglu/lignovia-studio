import { tr } from "@/lib/i18n/tr";
import { StatusPill } from "@/lib/ui/status-pill";
import type { BadgeTone } from "@/lib/ui/badge-styles";
import type { ExternalStepStatus } from "@/lib/types/database";

const statusTone: Record<ExternalStepStatus, BadgeTone> = {
  pending: "neutral",
  sent: "info",
  in_progress: "warning",
  received: "success",
  done: "success",
};

type ExternalStepStatusBadgeProps = {
  status: ExternalStepStatus;
  className?: string;
};

export function ExternalStepStatusBadge({
  status,
  className,
}: ExternalStepStatusBadgeProps) {
  return (
    <StatusPill tone={statusTone[status]} className={className}>
      {tr.externalStepStatus[status]}
    </StatusPill>
  );
}
