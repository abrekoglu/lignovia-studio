const isoDateFormatter = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const dayLabelFormatter = new Intl.DateTimeFormat("tr-TR", {
  weekday: "short",
});

const dayNumberFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
});

const weekRangeFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export type WeekDay = {
  date: string;
  label: string;
  dayNumber: string;
  isToday: boolean;
};

export type WeekBounds = {
  start: string;
  end: string;
  days: WeekDay[];
  label: string;
  prevWeek: string;
  nextWeek: string;
};

function toIsoDate(date: Date): string {
  return isoDateFormatter.format(date);
}

function parseIsoDate(isoDate: string): Date {
  return new Date(`${isoDate}T12:00:00`);
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function getMonday(date: Date): Date {
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  return addDays(date, diff);
}

export function getWeekBounds(anchorDate: Date = new Date()): WeekBounds {
  const monday = getMonday(anchorDate);
  const sunday = addDays(monday, 6);
  const today = toIsoDate(new Date());

  const days: WeekDay[] = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(monday, index);
    const isoDate = toIsoDate(date);

    return {
      date: isoDate,
      label: dayLabelFormatter.format(date),
      dayNumber: dayNumberFormatter.format(date),
      isToday: isoDate === today,
    };
  });

  const startLabel = weekRangeFormatter.format(monday);
  const endLabel = weekRangeFormatter.format(sunday);
  const sameYear = monday.getFullYear() === sunday.getFullYear();
  const label = sameYear
    ? `${dayNumberFormatter.format(monday)} – ${endLabel}`
    : `${startLabel} – ${endLabel}`;

  return {
    start: toIsoDate(monday),
    end: toIsoDate(sunday),
    days,
    label,
    prevWeek: toIsoDate(addDays(monday, -7)),
    nextWeek: toIsoDate(addDays(monday, 7)),
  };
}

export function parseWeekParam(week: string | undefined): WeekBounds {
  if (!week || !/^\d{4}-\d{2}-\d{2}$/.test(week)) {
    return getWeekBounds();
  }

  return getWeekBounds(parseIsoDate(week));
}
