import { tr } from "@/lib/i18n/tr";
import { StatusPill } from "@/lib/ui/status-pill";
import type { BadgeTone } from "@/lib/ui/badge-styles";
import type { ProjectStatus } from "@/lib/types/database";

const statusTone: Record<ProjectStatus, BadgeTone> = {
  new: "neutral",
  quoted: "info",
  active: "warning",
  external: "info",
  finishing: "warning",
  done: "success",
};

type StatusBadgeProps = {
  status: ProjectStatus;
  className?: string;
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <StatusPill tone={statusTone[status]} className={className}>
      {tr.status[status]}
    </StatusPill>
  );
}
