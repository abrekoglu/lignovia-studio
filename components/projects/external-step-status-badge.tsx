import { badgeVariants } from "@/lib/ui/badge-styles";
import { tr } from "@/lib/i18n/tr";
import type { ExternalStepStatus } from "@/lib/types/database";
import { cn } from "@/lib/utils";

const statusTone: Record<
  ExternalStepStatus,
  Parameters<typeof badgeVariants>[0]
> = {
  pending: { tone: "neutral" },
  sent: { tone: "sent" },
  in_progress: { tone: "progress" },
  received: { tone: "received" },
  done: { tone: "done" },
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
    <span className={cn(badgeVariants(statusTone[status]), className)}>
      {tr.externalStepStatus[status]}
    </span>
  );
}
