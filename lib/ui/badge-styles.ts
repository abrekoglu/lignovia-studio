import { cva } from "class-variance-authority";

export const badgeVariants = cva(
  "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      tone: {
        neutral: "bg-muted text-muted-foreground",
        subtle: "bg-secondary text-secondary-foreground",
        active: "bg-primary/10 text-primary",
        progress: "bg-[oklch(0.92_0.018_65)] text-[oklch(0.38_0.035_55)]",
        external: "bg-[oklch(0.93_0.012_75)] text-[oklch(0.36_0.028_70)]",
        finishing: "bg-[oklch(0.91_0.022_58)] text-[oklch(0.37_0.032_52)]",
        done: "bg-[oklch(0.93_0.022_145)] text-[oklch(0.36_0.038_145)]",
        sent: "bg-[oklch(0.93_0.012_75)] text-[oklch(0.36_0.028_70)]",
        received: "bg-[oklch(0.92_0.015_320)] text-[oklch(0.38_0.028_320)]",
        skipped: "bg-muted/70 text-muted-foreground",
        alert: "bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  }
);
