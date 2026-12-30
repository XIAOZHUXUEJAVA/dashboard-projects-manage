import { useMemo } from "react";
import type { CalendarIssue, CalendarResponse, Meeting } from "./schema";

export function useEventsByDate(data: CalendarResponse | undefined) {
  const meetings = data?.meetings;
  const issues = data?.issues;

  const meetingsByDate = useMemo(() => {
    const map = new Map<string, Meeting[]>();
    for (const meeting of meetings ?? []) {
      const list = map.get(meeting.date);
      if (list) {
        list.push(meeting);
      } else {
        map.set(meeting.date, [meeting]);
      }
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.start.localeCompare(b.start));
    }
    return map;
  }, [meetings]);

  const issuesByDate = useMemo(() => {
    const map = new Map<string, CalendarIssue[]>();
    for (const issue of issues ?? []) {
      const list = map.get(issue.dueDate);
      if (list) {
        list.push(issue);
      } else {
        map.set(issue.dueDate, [issue]);
      }
    }
    return map;
  }, [issues]);

  return { meetingsByDate, issuesByDate };
}
