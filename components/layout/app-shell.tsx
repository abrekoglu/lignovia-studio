import type { ReactNode } from "react";

import { AppNav } from "@/components/layout/app-nav";
import { typography } from "@/lib/ui/typography";
import { cn } from "@/lib/utils";

type AppShellProps = {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  headerContent?: ReactNode;
  mainClassName?: string;
};

export function AppShell({
  children,
  title,
  subtitle,
  headerContent,
  mainClassName,
}: AppShellProps) {
  return (
    <div className="flex min-h-full flex-col bg-background">
      <header className="border-b px-6 py-4">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-1">
            {headerContent ?? (
              <>
                {title ? <h1 className={typography.pageTitle}>{title}</h1> : null}
                {subtitle ? (
                  <p className={typography.bodyMuted}>{subtitle}</p>
                ) : null}
              </>
            )}
          </div>
          <AppNav />
        </div>
      </header>

      <main className={cn("mx-auto w-full max-w-3xl flex-1 p-6", mainClassName)}>
        {children}
      </main>
    </div>
  );
}
