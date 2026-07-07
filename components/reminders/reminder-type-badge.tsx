import { badgeVariants } from "@/lib/ui/badge-styles";
import { tr } from "@/lib/i18n/tr";
import type { ReminderType } from "@/lib/types/database";
import { cn } from "@/lib/utils";

const typeTone: Record<ReminderType, Parameters<typeof badgeVariants>[0]> = {
  deadline: { tone: "alert" },
  material: { tone: "progress" },
  follow_up: { tone: "sent" },
  other: { tone: "neutral" },
};

type ReminderTypeBadgeProps = {
  type: ReminderType;
  className?: string;
};

export function ReminderTypeBadge({ type, className }: ReminderTypeBadgeProps) {
  return (
    <span className={cn(badgeVariants(typeTone[type]), className)}>
      {tr.reminderType[type]}
    </span>
  );
}
