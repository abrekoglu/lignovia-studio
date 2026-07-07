import { tr } from "@/lib/i18n/tr";
import { StatusPill } from "@/lib/ui/status-pill";
import type { BadgeTone } from "@/lib/ui/badge-styles";
import type { ReminderType } from "@/lib/types/database";

const typeTone: Record<ReminderType, BadgeTone> = {
  deadline: "danger",
  material: "warning",
  follow_up: "info",
  other: "neutral",
};

type ReminderTypeBadgeProps = {
  type: ReminderType;
  className?: string;
};

export function ReminderTypeBadge({ type, className }: ReminderTypeBadgeProps) {
  return (
    <StatusPill tone={typeTone[type]} className={className}>
      {tr.reminderType[type]}
    </StatusPill>
  );
}
