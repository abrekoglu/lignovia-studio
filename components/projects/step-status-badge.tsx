import { badgeVariants } from "@/lib/ui/badge-styles";
import { tr } from "@/lib/i18n/tr";
import type { StepStatus } from "@/lib/types/database";
import { cn } from "@/lib/utils";

const statusTone: Record<StepStatus, Parameters<typeof badgeVariants>[0]> = {
  pending: { tone: "neutral" },
  in_progress: { tone: "progress" },
  done: { tone: "done" },
  skipped: { tone: "skipped" },
};

type StepStatusBadgeProps = {
  status: StepStatus;
  className?: string;
};

export function StepStatusBadge({ status, className }: StepStatusBadgeProps) {
  return (
    <span className={cn(badgeVariants(statusTone[status]), className)}>
      {tr.stepStatus[status]}
    </span>
  );
}
