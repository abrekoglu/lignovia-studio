import { cva, type VariantProps } from "class-variance-authority";

import { tr } from "@/lib/i18n/tr";
import type { ProjectStatus } from "@/lib/types/database";
import { cn } from "@/lib/utils";

const statusBadgeVariants = cva(
  "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      status: {
        new: "bg-muted text-muted-foreground",
        quoted:
          "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
        active:
          "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
        external:
          "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
        finishing:
          "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
        done: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
      },
    },
  }
);

type StatusBadgeProps = {
  status: ProjectStatus;
  className?: string;
} & VariantProps<typeof statusBadgeVariants>;

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span className={cn(statusBadgeVariants({ status }), className)}>
      {tr.status[status]}
    </span>
  );
}
