import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type DataRowProps = {
  children: ReactNode;
  trailing?: ReactNode;
  href?: string;
  as?: "div" | "li";
  className?: string;
  contentClassName?: string;
  trailingClassName?: string;
  muted?: boolean;
};

export function DataRow({
  children,
  trailing,
  href,
  as: Tag = "div",
  className,
  contentClassName,
  trailingClassName,
  muted,
}: DataRowProps) {
  const rowClassName = cn(
    "flex items-start gap-3 px-4 py-3 transition-colors",
    href && "hover:bg-muted/50",
    muted && "opacity-60",
    className
  );

  const content = (
    <>
      <div className={cn("min-w-0 flex-1", contentClassName)}>{children}</div>
      {trailing ? (
        <div
          className={cn(
            "flex shrink-0 items-center gap-1.5 self-start",
            trailingClassName
          )}
        >
          {trailing}
        </div>
      ) : null}
    </>
  );

  if (href) {
    return (
      <Tag className={rowClassName}>
        <Link href={href} className="flex w-full items-start gap-3">
          {content}
        </Link>
      </Tag>
    );
  }

  return <Tag className={rowClassName}>{content}</Tag>;
}
