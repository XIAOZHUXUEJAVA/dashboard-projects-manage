"use client";

import Link from "next/link";
import { CheckCircle, Circle, Plus } from "@phosphor-icons/react";
import { toDateKey } from "@/lib/date";
import { cn } from "@/lib/utils";
import { WEEKDAYS_FULL, WEEKDAYS_SHORT, chipToneClass } from "../constants";
import { issueDotColor } from "../format";
import type { CalendarIssue, Meeting } from "../schema";

function MeetingChip({ meeting }: { meeting: Meeting }) {
  return (
    <div
      title={`${meeting.start} – ${meeting.end} · ${meeting.title}`}
      className="flex h-5 min-w-0 items-center gap-1 rounded-md px-1.5 text-[11px] text-foreground"
    >
      <span className="size-1.5 shrink-0 rounded-full bg-violet" />
      <span className="shrink-0 text-muted-foreground tabular-nums">
        {meeting.start}
      </span>
      <span className="truncate font-medium">{meeting.title}</span>
    </div>
  );
}

function IssueChip({ issue }: { issue: CalendarIssue }) {
  return (
    <Link
      href={`/projects/${issue.projectSlug}`}
      title={`${issue.code} · ${issue.title}`}
      onClick={(event) => event.stopPropagation()}
      className={cn(
        "flex h-5 min-w-0 items-center gap-1 rounded-md px-1.5 text-[11px] text-foreground transition-[filter] hover:brightness-[0.96] dark:hover:brightness-125",
        chipToneClass[issue.tone],
        issue.done && "opacity-60"
      )}
    >
      {issue.done ? (
        <CheckCircle weight="fill" className="size-3 shrink-0 opacity-70" />
      ) : (
        <Circle weight="bold" className="size-3 shrink-0 opacity-70" />
      )}
      <span className="truncate font-medium">{issue.title}</span>
    </Link>
  );
}

export function MonthGrid({
  cells,
  monthStart,
  todayKey,
  selectedDate,
  meetingsByDate,
  issuesByDate,
  onSelectDate,
  onNewIssue,
}: {
  cells: Date[];
  monthStart: Date;
  todayKey: string;
  selectedDate: string;
  meetingsByDate: Map<string, Meeting[]>;
  issuesByDate: Map<string, CalendarIssue[]>;
  onSelectDate: (key: string) => void;
  onNewIssue: (key: string) => void;
}) {
  return (
    <>
      <div className="grid grid-cols-7 border-b text-[11px] font-medium text-muted-foreground">
        {WEEKDAYS_FULL.map((label, index) => (
          <div key={label} className="px-2 py-1.5 text-center sm:text-left">
            <span className="sm:hidden">{WEEKDAYS_SHORT[index]}</span>
            <span className="hidden sm:inline">{label}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((date, index) => {
          const key = toDateKey(date);
          const inMonth =
            date.getFullYear() === monthStart.getFullYear() &&
            date.getMonth() === monthStart.getMonth();
          const isWeekend = index % 7 >= 5;
          const isSelected = key === selectedDate;
          const isToday = key === todayKey;
          const dayMeetings = meetingsByDate.get(key) ?? [];
          const dayIssues = issuesByDate.get(key) ?? [];
          const visibleEvents = [
            ...dayMeetings.map((meeting) => ({
              kind: "meeting" as const,
              id: meeting.id,
              meeting,
            })),
            ...dayIssues.map((issue) => ({
              kind: "issue" as const,
              id: issue.id,
              issue,
            })),
          ];
          const shownEvents = visibleEvents.slice(0, 3);
          const extraCount = visibleEvents.length - shownEvents.length;
          const dots = visibleEvents.slice(0, 6);

          return (
            <div
              key={key}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={`${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日，${visibleEvents.length} 项日程`}
              onClick={() => onSelectDate(key)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelectDate(key);
                }
              }}
              className={cn(
                "group/day relative flex min-h-16 cursor-pointer flex-col gap-1 p-1 text-left outline-none transition-colors focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/30 sm:min-h-28 sm:p-1.5",
                index % 7 !== 6 && "border-r",
                index < 35 && "border-b",
                isSelected
                  ? "bg-brand-soft"
                  : cn(
                      !inMonth
                        ? "bg-tray/60"
                        : isWeekend
                          ? "bg-tray"
                          : "bg-card",
                      "hover:bg-muted/50"
                    )
              )}
            >
              <div className="flex items-center justify-center gap-1 sm:justify-between">
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full text-xs tabular-nums",
                    isSelected
                      ? "bg-foreground font-semibold text-background"
                      : isToday
                        ? "bg-muted font-semibold text-foreground"
                        : !inMonth
                          ? "text-subtle-foreground"
                          : "text-foreground"
                  )}
                >
                  {date.getDate()}
                </span>
                <button
                  type="button"
                  aria-label={`在 ${date.getMonth() + 1}月${date.getDate()}日 新建问题`}
                  onClick={(event) => {
                    event.stopPropagation();
                    onNewIssue(key);
                  }}
                  className="inline-flex size-6 shrink-0 items-center justify-center rounded-2xl text-muted-foreground opacity-0 transition-all outline-none hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/30 group-hover/day:opacity-100"
                >
                  <Plus weight="bold" className="size-3" />
                </button>
              </div>

              {dots.length > 0 ? (
                <div className="flex flex-wrap justify-center gap-0.5 sm:hidden">
                  {dots.map((event) =>
                    event.kind === "meeting" ? (
                      <span
                        key={event.id}
                        className="size-1.5 rounded-full bg-violet"
                      />
                    ) : (
                      <span
                        key={event.id}
                        className="size-1.5 rounded-full"
                        style={{
                          background: issueDotColor(event.issue),
                        }}
                      />
                    )
                  )}
                </div>
              ) : null}

              <div className="hidden min-w-0 flex-col gap-0.5 sm:flex">
                {shownEvents.map((event) =>
                  event.kind === "meeting" ? (
                    <MeetingChip key={event.id} meeting={event.meeting} />
                  ) : (
                    <IssueChip key={event.id} issue={event.issue} />
                  )
                )}
                {extraCount > 0 ? (
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onSelectDate(key);
                    }}
                    className="w-fit rounded px-1.5 text-left text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    +{extraCount} 更多
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
