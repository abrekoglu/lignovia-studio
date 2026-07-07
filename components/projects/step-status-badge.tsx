import { cva, type VariantProps } from "class-variance-authority";

import { tr } from "@/lib/i18n/tr";
import type { StepStatus } from "@/lib/types/database";
import { cn } from "@/lib/utils";

const stepStatusBadgeVariants = cva(
  "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      status: {
        pending: "bg-muted text-muted-foreground",
        in_progress:
          "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
        done: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
        skipped: "bg-slate-100 text-slate-600 dark:bg-slate-900 dark:text-slate-400",
      },
    },
  }
);

type StepStatusBadgeProps = {
  status: StepStatus;
  className?: string;
} & VariantProps<typeof stepStatusBadgeVariants>;

export function StepStatusBadge({ status, className }: StepStatusBadgeProps) {
  return (
    <span className={cn(stepStatusBadgeVariants({ status }), className)}>
      {tr.stepStatus[status]}
    </span>
  );
}
