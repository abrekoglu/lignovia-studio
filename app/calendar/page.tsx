import { AppShell } from "@/components/layout/app-shell";
import { ErrorBanner } from "@/components/layout/error-banner";
import { WeeklyCalendar } from "@/components/calendar/weekly-calendar";
import { listProjectsByDeadlineRange } from "@/lib/db/calendar";
import { parseWeekParam } from "@/lib/format/week";
import { tr } from "@/lib/i18n/tr";

type CalendarPageProps = {
  searchParams: Promise<{ week?: string }>;
};

export default async function CalendarPage({ searchParams }: CalendarPageProps) {
  const { week: weekParam } = await searchParams;
  const week = parseWeekParam(weekParam);
  const { data: projects, error } = await listProjectsByDeadlineRange(
    week.start,
    week.end
  );

  return (
    <AppShell title={tr.calendar} subtitle={tr.calendarSubtitle}>
      {error ? (
        <ErrorBanner message={`${tr.calendarLoadError}: ${error}`} />
      ) : (
        <WeeklyCalendar week={week} projects={projects ?? []} />
      )}
    </AppShell>
  );
}
