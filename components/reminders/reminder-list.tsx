import Link from "next/link";

import { ReminderTypeBadge } from "@/components/reminders/reminder-type-badge";
import { isReminderOverdue, reminderDueLabel } from "@/lib/format/reminder";
import { tr } from "@/lib/i18n/tr";
import type { Reminder, ReminderWithProject } from "@/lib/types/database";
import { cn } from "@/lib/utils";

type ReminderListProps = {
  reminders: Reminder[] | ReminderWithProject[];
  showProject?: boolean;
};

function hasProject(
  reminder: Reminder | ReminderWithProject
): reminder is ReminderWithProject {
  return "project" in reminder;
}

export function ReminderList({ reminders, showProject = false }: ReminderListProps) {
  if (reminders.length === 0) {
    return (
      <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
        {tr.remindersEmpty}
      </p>
    );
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
            <div className="flex flex-wrap items-center gap-2">
              <ReminderTypeBadge type={reminder.reminder_type} />
              {reminder.is_done ? (
                <span className="text-xs text-muted-foreground">{tr.reminderDone}</span>
              ) : null}
            </div>

            <div className="space-y-1">
              <p
                className={cn(
                  "text-sm font-medium",
                  reminder.is_done && "line-through"
                )}
              >
                {reminder.title}
              </p>
              {reminder.description ? (
                <p className="text-xs text-muted-foreground whitespace-pre-wrap">
                  {reminder.description}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span className={cn(overdue && "font-medium text-destructive")}>
                {tr.reminderDue}: {reminderDueLabel(reminder.due_date, reminder.is_done)}
              </span>
              {showProject && hasProject(reminder) && reminder.project ? (
                <Link
                  href={`/projects/${reminder.project.id}`}
                  className="font-medium text-foreground underline-offset-4 hover:underline"
                >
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
