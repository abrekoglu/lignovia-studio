import { tr } from "@/lib/i18n/tr";

const dateFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatReminderDueDate(dueDate: string | null): string | null {
  if (!dueDate) {
    return null;
  }

  return dateFormatter.format(new Date(`${dueDate}T12:00:00`));
}

export function isReminderOverdue(dueDate: string | null, isDone: boolean): boolean {
  if (!dueDate || isDone) {
    return false;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${dueDate}T12:00:00`);

  return due < today;
}

export function reminderDueLabel(dueDate: string | null, isDone: boolean): string {
  const formatted = formatReminderDueDate(dueDate);

  if (!formatted) {
    return tr.reminderNoDueDate;
  }

  if (isReminderOverdue(dueDate, isDone)) {
    return tr.reminderOverdue(formatted);
  }

  return formatted;
}
