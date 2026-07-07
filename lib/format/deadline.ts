import { tr } from "@/lib/i18n/tr";
import type { ProjectPriority } from "@/lib/types/database";

const dateFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatProjectDeadline(
  deadline: string | null,
  priority: ProjectPriority
): string {
  if (deadline) {
    return dateFormatter.format(new Date(`${deadline}T12:00:00`));
  }

  if (priority === "urgent") {
    return tr.deadlineAsap;
  }

  return tr.deadlineNone;
}
