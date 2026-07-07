import Link from "next/link";

import { ReminderTypeBadge } from "@/components/reminders/reminder-type-badge";
import { Button } from "@/components/ui/button";
import { DataRow } from "@/lib/ui/data-row";
import { EmptyState } from "@/lib/ui/empty-state";
import { isReminderOverdue, reminderDueLabel } from "@/lib/format/reminder";
import { tr } from "@/lib/i18n/tr";
import { listSurface, listSurfaceDivider } from "@/lib/ui/surface-styles";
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

function getReminderProjectHref(
  reminder: Reminder | ReminderWithProject
): string | null {
  if (hasProject(reminder) && reminder.project) {
    return `/projects/${reminder.project.id}`;
  }

  if (reminder.project_id) {
    return `/projects/${reminder.project_id}`;
  }

  return null;
}

type ReminderRowProps = {
  reminder: Reminder | ReminderWithProject;
  showProject: boolean;
  hasActions: boolean;
  onEdit?: (reminder: Reminder) => void;
  onDelete?: (reminder: Reminder) => void;
};

function ReminderRow({
  reminder,
  showProject,
  hasActions,
  onEdit,
  onDelete,
}: ReminderRowProps) {
  const overdue = isReminderOverdue(reminder.due_date, reminder.is_done);
  const projectHref = getReminderProjectHref(reminder);
  const rowHref = !hasActions ? projectHref : null;

  const content = (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <ReminderTypeBadge type={reminder.reminder_type} />
        {reminder.is_done ? (
          <span className={typography.caption}>{tr.reminderDone}</span>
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
          rowHref ? (
            <span>{reminder.project.title}</span>
          ) : (
            <Link href={`/projects/${reminder.project.id}`}>
              {reminder.project.title}
            </Link>
          )
        ) : null}
      </div>
    </div>
  );

  const trailing = hasActions ? (
    <>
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
    </>
  ) : undefined;

  return (
    <DataRow
      as="li"
      href={rowHref ?? undefined}
      muted={reminder.is_done}
      trailing={trailing}
    >
      {content}
    </DataRow>
  );
}

export function ReminderList({
  reminders,
  showProject = false,
  onEdit,
  onDelete,
}: ReminderListProps) {
  const hasActions = Boolean(onEdit || onDelete);

  if (reminders.length === 0 && !hasActions) {
    return <EmptyState compact>{tr.remindersEmpty}</EmptyState>;
  }

  if (reminders.length === 0) {
    return null;
  }

  return (
    <ul className={cn(listSurface, listSurfaceDivider)}>
      {reminders.map((reminder) => (
        <ReminderRow
          key={reminder.id}
          reminder={reminder}
          showProject={showProject}
          hasActions={hasActions}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
