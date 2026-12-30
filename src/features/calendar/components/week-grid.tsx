"use client";

import Link from "next/link";
import { CheckCircle, Circle, Plus } from "@phosphor-icons/react";
import { AvatarStack } from "@/components/shared/person-avatar";
import type { Member } from "@/features/members/schema";
import { toDateKey } from "@/lib/date";
import { cn } from "@/lib/utils";
import { WEEKDAYS_FULL, chipToneClass } from "../constants";
import type { CalendarIssue, Meeting } from "../schema";

export function WeekGrid({
  days,
  todayKey,
  selectedDate,
  meetingsByDate,
  issuesByDate,
  memberMap,
  onSelectDate,
  onNewIssue,
}: {
  days: Date[];
  todayKey: string;
  selectedDate: string;
  meetingsByDate: Map<string, Meeting[]>;
  issuesByDate: Map<string, CalendarIssue[]>;
  memberMap: Map<string, Member>;
  onSelectDate: (key: string) => void;
  onNewIssue: (key: string) => void;
}) {
  return (
    <div className="overflow-x-auto scrollbar-thin">
      <div className="min-w-[760px]">
        <div className="grid grid-cols-7 border-b">
          {days.map((day, index) => {
            const key = toDateKey(day);
            const isSelected = key === selectedDate;
            const isToday = key === todayKey;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectDate(key)}
                className={cn(
                  "flex flex-col items-center gap-1 border-r px-2 py-2.5 text-center transition-colors last:border-r-0 hover:bg-muted/50",
                  isSelected && "bg-brand-soft"
                )}
              >
                <span className="text-[11px] font-medium text-muted-foreground">
                  {WEEKDAYS_FULL[index]}
                </span>
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full text-xs tabular-nums",
                    isSelected
                      ? "bg-foreground font-semibold text-background"
                      : isToday
                        ? "bg-muted font-semibold text-foreground"
                        : "text-foreground"
                  )}
                >
                  {day.getDate()}
                </span>
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-7">
          {days.map((day) => {
            const key = toDateKey(day);
            const isSelected = key === selectedDate;
            const dayMeetings = meetingsByDate.get(key) ?? [];
            const dayIssues = issuesByDate.get(key) ?? [];
            return (
              <div
                key={key}
                onClick={() => onSelectDate(key)}
                className={cn(
                  "group/day flex min-h-[420px] cursor-pointer flex-col gap-1.5 border-r p-1.5 last:border-r-0",
                  isSelected ? "bg-brand-soft" : "bg-card"
                )}
              >
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    aria-label={`在 ${day.getMonth() + 1}月${day.getDate()}日 新建问题`}
                    onClick={(event) => {
                      event.stopPropagation();
                      onNewIssue(key);
                    }}
                    className="inline-flex size-6 shrink-0 items-center justify-center rounded-2xl text-muted-foreground opacity-0 transition-all outline-none hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/30 group-hover/day:opacity-100"
                  >
                    <Plus weight="bold" className="size-3" />
                  </button>
                </div>

                {dayMeetings.map((meeting) => {
                  const attendees = meeting.memberIds.flatMap((id) => {
                    const member = memberMap.get(id);
                    return member
                      ? [
                          {
                            id: member.id,
                            name: member.name,
                            avatar: member.avatar,
                          },
                        ]
                      : [];
                  });
                  return (
                    <div
                      key={meeting.id}
                      title={`${meeting.start} – ${meeting.end} · ${meeting.title}`}
                      className="rounded-lg bg-muted/70 px-2 py-1.5"
                    >
                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground tabular-nums">
                        <span className="size-1.5 shrink-0 rounded-full bg-violet" />
                        {meeting.start} – {meeting.end}
                      </div>
                      <div className="mt-0.5 truncate text-xs font-medium text-foreground">
                        {meeting.title}
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-1">
                        <span className="min-w-0 truncate text-[11px] text-muted-foreground">
                          {meeting.location}
                        </span>
                        {attendees.length > 0 ? (
                          <AvatarStack members={attendees} max={2} size="size-4" />
                        ) : null}
                      </div>
                    </div>
                  );
                })}

                {dayIssues.map((issue) => (
                  <Link
                    key={issue.id}
                    href={`/projects/${issue.projectSlug}`}
                    title={`${issue.code} · ${issue.title}`}
                    onClick={(event) => event.stopPropagation()}
                    className={cn(
                      "flex flex-col gap-0.5 rounded-lg px-2 py-1.5 text-foreground transition-[filter] hover:brightness-[0.96] dark:hover:brightness-125",
                      chipToneClass[issue.tone],
                      issue.done && "opacity-60"
                    )}
                  >
                    <span className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
                      {issue.done ? (
                        <CheckCircle weight="fill" className="size-3 shrink-0" />
                      ) : (
                        <Circle weight="bold" className="size-3 shrink-0" />
                      )}
                      <span className="font-mono">{issue.code}</span>
                    </span>
                    <span className="line-clamp-2 text-xs font-medium">
                      {issue.title}
                    </span>
                  </Link>
                ))}

                {dayMeetings.length === 0 && dayIssues.length === 0 ? (
                  <span className="px-1 pt-1 text-[11px] text-subtle-foreground">
                    无日程
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
