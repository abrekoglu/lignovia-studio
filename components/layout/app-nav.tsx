"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { tr } from "@/lib/i18n/tr";
import { cn } from "@/lib/utils";

const navItems = [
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
  {
    href: "/",
    label: tr.dashboard,
    isActive: (pathname: string) => pathname === "/",
  },
] as const;

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="flex shrink-0 flex-wrap justify-end gap-2" aria-label="Ana menü">
      {navItems.map((item) => {
        const active = item.isActive(pathname);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              buttonVariants({ variant: active ? "default" : "outline", size: "sm" })
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
