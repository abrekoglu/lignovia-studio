import type { ReactNode } from "react";

import { typography } from "@/lib/ui/typography";
import { emptySurface } from "@/lib/ui/surface-styles";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  children: ReactNode;
  className?: string;
  compact?: boolean;
};

export function EmptyState({ children, className, compact }: EmptyStateProps) {
  return (
    <p
      className={cn(
        emptySurface,
        typography.bodyMuted,
        compact && "py-6",
        className
      )}
    >
      {children}
    </p>
  );
}
