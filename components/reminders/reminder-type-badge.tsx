import { cva, type VariantProps } from "class-variance-authority";

import { tr } from "@/lib/i18n/tr";
import type { ReminderType } from "@/lib/types/database";
import { cn } from "@/lib/utils";

const reminderTypeBadgeVariants = cva(
  "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      type: {
        deadline:
          "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
        material:
          "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
        follow_up:
          "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
        other: "bg-muted text-muted-foreground",
      },
    },
  }
);

type ReminderTypeBadgeProps = {
  type: ReminderType;
  className?: string;
} & VariantProps<typeof reminderTypeBadgeVariants>;

export function ReminderTypeBadge({ type, className }: ReminderTypeBadgeProps) {
  return (
    <span className={cn(reminderTypeBadgeVariants({ type }), className)}>
      {tr.reminderType[type]}
    </span>
  );
}
