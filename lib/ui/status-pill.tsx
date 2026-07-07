import type { ReactNode } from "react";

import { badgeVariants, dotVariants, type BadgeTone } from "@/lib/ui/badge-styles";
import { cn } from "@/lib/utils";

type StatusPillProps = {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
};

export function StatusPill({ tone = "neutral", children, className }: StatusPillProps) {
  return (
    <span className={cn(badgeVariants({ tone }), className)}>
      <span className={dotVariants({ tone })} aria-hidden />
      {children}
    </span>
  );
}
