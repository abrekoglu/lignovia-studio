import { cva } from "class-variance-authority";

export type BadgeTone = "neutral" | "info" | "success" | "warning" | "danger";

export const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      tone: {
        neutral: "bg-muted text-muted-foreground",
        info: "bg-[oklch(0.95_0.02_250)] text-[oklch(0.38_0.06_250)]",
        success: "bg-[oklch(0.95_0.03_155)] text-[oklch(0.36_0.06_155)]",
        warning: "bg-[oklch(0.96_0.04_75)] text-[oklch(0.4_0.08_65)]",
        danger: "bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  }
);

export const dotVariants = cva("size-1.5 shrink-0 rounded-full", {
  variants: {
    tone: {
      neutral: "bg-muted-foreground",
      info: "bg-[oklch(0.48_0.12_250)]",
      success: "bg-[oklch(0.52_0.14_155)]",
      warning: "bg-[oklch(0.62_0.14_65)]",
      danger: "bg-destructive",
    },
  },
  defaultVariants: {
    tone: "neutral",
  },
});
