import Link from "next/link";
import type { ReactNode } from "react";

import { typography } from "@/lib/ui/typography";
import { cn } from "@/lib/utils";

type DashboardSectionProps = {
  title: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  children: ReactNode;
};

export function DashboardSection({
  title,
  viewAllHref,
  viewAllLabel,
  children,
}: DashboardSectionProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className={typography.sectionTitle}>{title}</h2>
        {viewAllHref && viewAllLabel ? (
          <Link
            href={viewAllHref}
            className={cn(typography.caption, "shrink-0 hover:text-foreground")}
          >
            {viewAllLabel}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}
