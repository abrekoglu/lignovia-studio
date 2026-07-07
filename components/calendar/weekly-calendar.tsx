import Link from "next/link";

import { StatusBadge } from "@/components/projects/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { DataRow } from "@/lib/ui/data-row";
import { formatProjectDeadline } from "@/lib/format/deadline";
import type { WeekBounds } from "@/lib/format/week";
import { tr } from "@/lib/i18n/tr";
import { listSurface, listSurfaceDivider } from "@/lib/ui/surface-styles";
import { typography } from "@/lib/ui/typography";
import type { ProjectWithClient } from "@/lib/types/database";
import { cn } from "@/lib/utils";

type WeeklyCalendarProps = {
  week: WeekBounds;
  projects: ProjectWithClient[];
};

function groupProjectsByDeadline(
  projects: ProjectWithClient[]
): Map<string, ProjectWithClient[]> {
  const grouped = new Map<string, ProjectWithClient[]>();

  for (const project of projects) {
    if (!project.deadline) continue;

    const existing = grouped.get(project.deadline) ?? [];
    existing.push(project);
    grouped.set(project.deadline, existing);
  }

  return grouped;
}

export function WeeklyCalendar({ week, projects }: WeeklyCalendarProps) {
  const projectsByDay = groupProjectsByDeadline(projects);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className={typography.caption}>{tr.calendarWeekLabel}</p>
          <p className={typography.sectionTitle}>{week.label}</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/calendar?week=${week.prevWeek}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            {tr.calendarPrevWeek}
          </Link>
          <Link
            href="/calendar"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            {tr.calendarThisWeek}
          </Link>
          <Link
            href={`/calendar?week=${week.nextWeek}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            {tr.calendarNextWeek}
          </Link>
        </div>
      </div>

      <div className="space-y-3">
        {week.days.map((day) => {
          const dayProjects = projectsByDay.get(day.date) ?? [];

          return (
            <section
              key={day.date}
              className={cn(
                listSurface,
                day.isToday && "border-primary/30 ring-1 ring-primary/10"
              )}
            >
              <header className="flex items-center justify-between border-b border-border/60 px-4 py-2.5">
                <div className="flex items-baseline gap-2">
                  <span className={cn("capitalize", typography.emphasis)}>
                    {day.label}
                  </span>
                  <span className={typography.bodyMuted}>{day.dayNumber}</span>
                  {day.isToday && (
                    <span
                      className={cn(
                        "rounded-full bg-primary/10 px-2 py-0.5 text-primary",
                        typography.caption
                      )}
                    >
                      {tr.calendarToday}
                    </span>
                  )}
                </div>
                <span className={typography.caption}>
                  {dayProjects.length > 0
                    ? tr.calendarProjectCount(dayProjects.length)
                    : tr.calendarNoProjects}
                </span>
              </header>

              {dayProjects.length === 0 ? (
                <p className={cn("px-4 py-3", typography.bodyMuted)}>
                  {tr.calendarDayEmpty}
                </p>
              ) : (
                <ul className={listSurfaceDivider}>
                  {dayProjects.map((project) => (
                    <DataRow
                      key={project.id}
                      as="li"
                      href={`/projects/${project.id}`}
                      trailing={
                        <>
                          <StatusBadge status={project.status} />
                          <span className={typography.bodyMuted}>
                            {formatProjectDeadline(project.deadline, project.priority)}
                          </span>
                        </>
                      }
                    >
                      <div className="space-y-1">
                        <p className={cn("truncate", typography.emphasis)}>
                          {project.title}
                        </p>
                        <p className={typography.bodyMuted}>{project.client.name}</p>
                      </div>
                    </DataRow>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
