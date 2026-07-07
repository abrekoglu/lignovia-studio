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
    <div className="flex min-h-full bg-background">
      <aside className="hidden w-56 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <div className="border-b border-sidebar-border px-4 py-5">
          <Link
            href="/"
            className={cn(
              typography.emphasis,
              "block text-sm tracking-tight transition-colors hover:text-sidebar-primary"
            )}
          >
            {tr.appName}
          </Link>
        </div>
        <AppNav variant="sidebar" />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b bg-card px-4 py-3 md:hidden">
          <div className="space-y-3">
            <Link
              href="/"
              className={cn(typography.emphasis, "text-sm tracking-tight")}
            >
              {tr.appName}
            </Link>
            <AppNav variant="mobile" />
          </div>
        </header>

        {hasPageHeader ? (
          <header className="border-b bg-card px-6 py-5 md:px-8">
            <div className="mx-auto w-full max-w-6xl">
              {headerContent ?? (
                <div className="min-w-0 space-y-1">
                  {title ? <h1 className={typography.pageTitle}>{title}</h1> : null}
                  {subtitle ? (
                    <p className={typography.bodyMuted}>{subtitle}</p>
                  ) : null}
                </div>
              )}
            </div>
          </header>
        ) : null}

        <main
          className={cn(
            "mx-auto w-full max-w-6xl flex-1 p-6 md:p-8",
            mainClassName
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
