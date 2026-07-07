"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Calendar, FolderKanban, LayoutDashboard, ListOrdered } from "lucide-react";

import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import { cn } from "@/lib/utils";

const navItems = [
  {
    href: "/",
    label: tr.dashboard,
    icon: LayoutDashboard,
    isActive: (pathname: string) => pathname === "/",
  },
  {
    href: "/queue",
    label: tr.queue,
    icon: ListOrdered,
    isActive: (pathname: string) => pathname === "/queue",
  },
  {
    href: "/projects",
    label: tr.projects,
    icon: FolderKanban,
    isActive: (pathname: string) => pathname.startsWith("/projects"),
  },
  {
    href: "/calendar",
    label: tr.calendar,
    icon: Calendar,
    isActive: (pathname: string) => pathname === "/calendar",
  },
  {
    href: "/reminders",
    label: tr.reminders,
    icon: Bell,
    isActive: (pathname: string) => pathname === "/reminders",
  },
] as const;

type AppNavProps = {
  variant?: "sidebar" | "mobile";
};

export function AppNav({ variant = "sidebar" }: AppNavProps) {
  const pathname = usePathname();
  const isSidebar = variant === "sidebar";

  return (
    <nav
      className={cn(
        isSidebar ? "flex flex-1 flex-col gap-0.5 px-3 py-2" : "flex flex-wrap gap-1"
      )}
      aria-label="Ana menü"
    >
      {navItems.map((item) => {
        const active = item.isActive(pathname);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              typography.body,
              "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              active &&
                "bg-sidebar-accent font-medium text-sidebar-accent-foreground",
              !isSidebar && "px-2 py-1.5"
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
