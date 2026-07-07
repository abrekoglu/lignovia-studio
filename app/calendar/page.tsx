import Link from "next/link";

import { WeeklyCalendar } from "@/components/calendar/weekly-calendar";
import { buttonVariants } from "@/components/ui/button";
import { listProjectsByDeadlineRange } from "@/lib/db/calendar";
import { parseWeekParam } from "@/lib/format/week";
import { tr } from "@/lib/i18n/tr";
import { cn } from "@/lib/utils";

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
    <div className="flex min-h-full flex-col bg-background">
      <header className="border-b px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold">{tr.calendar}</h1>
            <p className="text-sm text-muted-foreground">{tr.calendarSubtitle}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href="/projects" className={cn(buttonVariants({ variant: "outline" }))}>
              {tr.projects}
            </Link>
            <Link href="/" className={cn(buttonVariants({ variant: "ghost" }))}>
              {tr.dashboard}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 p-6">
        {error ? (
          <p className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {tr.calendarLoadError}: {error}
          </p>
        ) : (
          <WeeklyCalendar week={week} projects={projects ?? []} />
        )}
      </main>
    </div>
  );
}
