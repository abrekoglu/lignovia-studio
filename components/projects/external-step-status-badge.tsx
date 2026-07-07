import { cva, type VariantProps } from "class-variance-authority";

import { tr } from "@/lib/i18n/tr";
import type { ExternalStepStatus } from "@/lib/types/database";
import { cn } from "@/lib/utils";

const externalStepStatusBadgeVariants = cva(
  "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      status: {
        pending: "bg-muted text-muted-foreground",
        sent: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
        in_progress:
          "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
        received:
          "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
        done: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
      },
    },
  }
);

type ExternalStepStatusBadgeProps = {
  status: ExternalStepStatus;
  className?: string;
} & VariantProps<typeof externalStepStatusBadgeVariants>;

export function ExternalStepStatusBadge({
  status,
  className,
}: ExternalStepStatusBadgeProps) {
  return (
    <span className={cn(externalStepStatusBadgeVariants({ status }), className)}>
      {tr.externalStepStatus[status]}
    </span>
  );
}
