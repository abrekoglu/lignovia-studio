import { badgeVariants } from "@/lib/ui/badge-styles";
import { tr } from "@/lib/i18n/tr";
import type { ProjectStatus } from "@/lib/types/database";
import { cn } from "@/lib/utils";

const statusTone: Record<ProjectStatus, Parameters<typeof badgeVariants>[0]> = {
  new: { tone: "neutral" },
  quoted: { tone: "sent" },
  active: { tone: "progress" },
  external: { tone: "external" },
  finishing: { tone: "finishing" },
  done: { tone: "done" },
};

type StatusBadgeProps = {
  status: ProjectStatus;
  className?: string;
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span className={cn(badgeVariants(statusTone[status]), className)}>
      {tr.status[status]}
    </span>
  );
}
