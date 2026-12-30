import { addDays, parseDateKey } from "@/lib/date";
import { WEEKDAYS_FULL, toneDotColor } from "./constants";
import type { CalendarIssue } from "./schema";

export function issueDotColor(issue: CalendarIssue) {
  return issue.done ? "var(--muted-foreground)" : toneDotColor[issue.tone];
}

export function monthTitle(date: Date) {
  return `${date.getFullYear()}年${date.getMonth() + 1}月`;
}

export function weekTitle(weekStart: Date) {
  const end = addDays(weekStart, 6);
  const startLabel = `${weekStart.getFullYear()}年${weekStart.getMonth() + 1}月${weekStart.getDate()}日`;
  const endLabel =
    weekStart.getFullYear() === end.getFullYear()
      ? `${end.getMonth() + 1}月${end.getDate()}日`
      : `${end.getFullYear()}年${end.getMonth() + 1}月${end.getDate()}日`;
  return `${startLabel} – ${endLabel}`;
}

export function agendaTitle(key: string) {
  const date = parseDateKey(key);
  const weekday = WEEKDAYS_FULL[(date.getDay() + 6) % 7];
  return `${date.getMonth() + 1}月${date.getDate()}日 ${weekday}`;
}
