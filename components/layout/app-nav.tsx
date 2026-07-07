"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import { cn } from "@/lib/utils";

const navItems = [
  {
    href: "/",
    label: tr.dashboard,
    isActive: (pathname: string) => pathname === "/",
  },
  {
    href: "/projects",
    label: tr.projects,
    isActive: (pathname: string) => pathname.startsWith("/projects"),
  },
  {
    href: "/calendar",
    label: tr.calendar,
    isActive: (pathname: string) => pathname === "/calendar",
  },
  {
    href: "/reminders",
    label: tr.reminders,
    isActive: (pathname: string) => pathname === "/reminders",
  },
] as const;

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="flex shrink-0 flex-wrap justify-end gap-1" aria-label="Ana menü">
      {navItems.map((item) => {
        const active = item.isActive(pathname);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              typography.body,
              "relative rounded-md px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground",
              active &&
                "text-foreground after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
