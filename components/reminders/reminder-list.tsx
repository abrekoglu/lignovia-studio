import Link from "next/link";

import { ReminderTypeBadge } from "@/components/reminders/reminder-type-badge";
import { Button } from "@/components/ui/button";
import { isReminderOverdue, reminderDueLabel } from "@/lib/format/reminder";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { Reminder, ReminderWithProject } from "@/lib/types/database";
import { cn } from "@/lib/utils";

type ReminderListProps = {
  reminders: Reminder[] | ReminderWithProject[];
  showProject?: boolean;
  onEdit?: (reminder: Reminder) => void;
  onDelete?: (reminder: Reminder) => void;
};

function hasProject(
  reminder: Reminder | ReminderWithProject
): reminder is ReminderWithProject {
  return "project" in reminder;
}

export function ReminderList({
  reminders,
  showProject = false,
  onEdit,
  onDelete,
}: ReminderListProps) {
  const hasActions = Boolean(onEdit || onDelete);

  if (reminders.length === 0 && !hasActions) {
    return (
      <p
        className={cn(
          "rounded-lg border border-dashed px-4 py-6 text-center",
          typography.bodyMuted
        )}
      >
        {tr.remindersEmpty}
      </p>
    );
  }

  if (reminders.length === 0) {
    return null;
  }

  return (
    <ul className="divide-y rounded-lg border">
      {reminders.map((reminder) => {
        const overdue = isReminderOverdue(reminder.due_date, reminder.is_done);

        return (
          <li
            key={reminder.id}
            className={cn(
              "space-y-2 px-4 py-3",
              reminder.is_done && "opacity-60"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <ReminderTypeBadge type={reminder.reminder_type} />
                {reminder.is_done ? (
                  <span className={typography.caption}>{tr.reminderDone}</span>
                ) : null}
              </div>
              {onEdit || onDelete ? (
                <span className="flex gap-1">
                  {onEdit ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onEdit(reminder)}
                    >
                      {tr.projectItemEdit}
                    </Button>
                  ) : null}
                  {onDelete ? (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => onDelete(reminder)}
                    >
                      {tr.projectDeleteAction}
                    </Button>
                  ) : null}
                </span>
              ) : null}
            </div>

            <div className="space-y-1">
              <p
                className={cn(
                  typography.emphasis,
                  reminder.is_done && "line-through"
                )}
              >
                {reminder.title}
              </p>
              {reminder.description ? (
                <p className={cn("whitespace-pre-wrap", typography.caption)}>
                  {reminder.description}
                </p>
              ) : null}
            </div>

            <div
              className={cn(
                "flex flex-wrap items-center gap-x-3 gap-y-1",
                typography.caption
              )}
            >
              <span className={cn(overdue && "font-medium text-destructive")}>
                {tr.reminderDue}: {reminderDueLabel(reminder.due_date, reminder.is_done)}
              </span>
              {showProject && hasProject(reminder) && reminder.project ? (
                <Link href={`/projects/${reminder.project.id}`}>
                  {reminder.project.title}
                </Link>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
