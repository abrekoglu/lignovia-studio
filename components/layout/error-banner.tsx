import { typography } from "@/lib/ui/typography";
import { cn } from "@/lib/utils";

type ErrorBannerProps = {
  message: string;
  className?: string;
};

export function ErrorBanner({ message, className }: ErrorBannerProps) {
  return (
    <p
      className={cn(
        "rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-destructive",
        typography.body,
        className
      )}
    >
      {message}
    </p>
  );
}
