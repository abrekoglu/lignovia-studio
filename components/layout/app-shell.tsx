import type { ReactNode } from "react";
import Link from "next/link";

import { AppNav } from "@/components/layout/app-nav";
import { tr } from "@/lib/i18n/tr";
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
  const hasPageHeader = Boolean(title || subtitle || headerContent);

  return (
    <div className="flex min-h-full flex-col bg-background">
      <header className="border-b px-6 py-4">
        <div className="mx-auto flex max-w-4xl flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/"
              className={cn(
                typography.emphasis,
                "text-base tracking-tight transition-colors hover:text-primary"
              )}
            >
              {tr.appName}
            </Link>
            <AppNav />
          </div>
          {hasPageHeader ? (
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
          ) : null}
        </div>
      </header>

      <main className={cn("mx-auto w-full max-w-4xl flex-1 p-6", mainClassName)}>
        {children}
      </main>
    </div>
  );
}
