import { AppShell } from "@/components/layout/app-shell";
import { ErrorBanner } from "@/components/layout/error-banner";
import { ReminderList } from "@/components/reminders/reminder-list";
import { listReminders } from "@/lib/db/reminders";
import { tr } from "@/lib/i18n/tr";

export default async function RemindersPage() {
  const { data: reminders, error } = await listReminders();

  return (
    <AppShell title={tr.reminders} subtitle={tr.remindersSubtitle}>
      {error ? (
        <ErrorBanner message={`${tr.remindersLoadError}: ${error}`} />
      ) : (
        <ReminderList reminders={reminders ?? []} showProject />
      )}
    </AppShell>
  );
}
