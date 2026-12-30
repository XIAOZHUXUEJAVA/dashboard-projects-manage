"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import {
  CaretLeft,
  CaretRight,
  CheckCircle,
  Circle,
  MapPin,
  Plus,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingSwap } from "@/components/shared/loading-swap";
import { AvatarStack, MemberAvatar } from "@/components/shared/member-avatar";
import { PageHeader } from "@/components/shared/page-header";
import { SegmentTabs } from "@/components/shared/segment-tabs";
import { priorityMeta } from "@/components/shared/status-badge";
import { useCalendarQuery } from "@/features/calendar/queries";
import type { CalendarIssue, Meeting } from "@/features/calendar/schema";
import { useMembersQuery } from "@/features/members/queries";
import type { PastelTone } from "@/features/members/schema";
import {
  addDays,
  parseDateKey,
  startOfDay,
  startOfWeek,
  toDateKey,
} from "@/lib/date";
import { cn } from "@/lib/utils";
import { NewIssueDialog } from "./new-issue-dialog";

type CalendarViewMode = "month" | "week";

const WEEKDAYS_SHORT = ["一", "二", "三", "四", "五", "六", "日"];
const WEEKDAYS_FULL = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];

const EASE_OUT_SOFT = [0.22, 1, 0.36, 1] as const;
const EASE_IN_SOFT = [0.4, 0, 1, 1] as const;

const chipToneClass: Record<PastelTone, string> = {
  lavender: "bg-lavender",
  sky: "bg-sky",
  peach: "bg-peach",
  mint: "bg-mint",
  rose: "bg-rose",
};

const toneDotColor: Record<PastelTone, string> = {
  lavender: "var(--violet)",
  sky: "var(--blue)",
  peach: "var(--orange)",
  mint: "var(--green)",
  rose: "var(--red)",
};

function issueDotColor(issue: CalendarIssue) {
  return issue.done ? "var(--muted-foreground)" : toneDotColor[issue.tone];
}

function monthTitle(date: Date) {
  return `${date.getFullYear()}年${date.getMonth() + 1}月`;
}

function weekTitle(weekStart: Date) {
  const end = addDays(weekStart, 6);
  const startLabel = `${weekStart.getFullYear()}年${weekStart.getMonth() + 1}月${weekStart.getDate()}日`;
  const endLabel =
    weekStart.getFullYear() === end.getFullYear()
      ? `${end.getMonth() + 1}月${end.getDate()}日`
      : `${end.getFullYear()}年${end.getMonth() + 1}月${end.getDate()}日`;
  return `${startLabel} – ${endLabel}`;
}

function agendaTitle(key: string) {
  const date = parseDateKey(key);
  const weekday = WEEKDAYS_FULL[(date.getDay() + 6) % 7];
  return `${date.getMonth() + 1}月${date.getDate()}日 ${weekday}`;
}

function CalendarSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-[var(--gap)] px-gutter pt-4 pb-10 md:pt-5">
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-8 w-24 rounded-xl" />
      </div>
      <div className="grid items-start gap-[var(--gap)] xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="overflow-hidden rounded-2xl border bg-card">
          <div className="flex items-center gap-2 border-b px-3 py-2.5 md:px-4">
            <Skeleton className="size-7 rounded-xl" />
            <Skeleton className="size-7 rounded-xl" />
            <Skeleton className="ml-1 h-5 w-28" />
            <div className="ml-auto flex gap-2">
              <Skeleton className="h-7 w-16 rounded-xl" />
              <Skeleton className="h-7 w-24 rounded-xl" />
            </div>
          </div>
          <div className="grid grid-cols-7 border-b py-2">
            {Array.from({ length: 7 }).map((_, index) => (
              <Skeleton key={index} className="mx-auto h-3 w-8" />
            ))}
          </div>
          <div className="grid grid-cols-7">
            {Array.from({ length: 42 }).map((_, index) => (
              <div
                key={index}
                className="min-h-16 border-r border-b p-1.5 sm:min-h-28"
              >
                <Skeleton className="size-6 rounded-full" />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-card">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="mt-2 h-3.5 w-52" />
          <div className="mt-4 space-y-2">
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CalendarView() {
  const { data, isPending, isError, refetch } = useCalendarQuery();
  const { data: membersData } = useMembersQuery();

  const reduceMotion = useReducedMotion();
  const [view, setView] = useState<CalendarViewMode>("month");
  const [direction, setDirection] = useState<-1 | 0 | 1>(0);
  const [today, setToday] = useState<Date | null>(null);
  const [anchor, setAnchor] = useState<Date | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [newIssueDate, setNewIssueDate] = useState<string | null>(null);
  const bodyMeasureRef = useRef<HTMLDivElement>(null);
  const [bodyHeight, setBodyHeight] = useState<number | "auto">("auto");

  const hasData = Boolean(data);
  useLayoutEffect(() => {
    const el = bodyMeasureRef.current;
    if (!el) return;
    const update = () => setBodyHeight(el.getBoundingClientRect().height);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [view, hasData]);

  useEffect(() => {
    const now = startOfDay(new Date());
    setToday(now);
    setAnchor(now);
    setSelectedDate(toDateKey(now));
  }, []);

  const memberMap = useMemo(
    () =>
      new Map(
        (membersData?.items ?? []).map((member) => [member.id, member])
      ),
    [membersData?.items]
  );

  const meetingsByDate = useMemo(() => {
    const map = new Map<string, Meeting[]>();
    for (const meeting of data?.meetings ?? []) {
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
  }, [data?.meetings]);

  const issuesByDate = useMemo(() => {
    const map = new Map<string, CalendarIssue[]>();
    for (const issue of data?.issues ?? []) {
      const list = map.get(issue.dueDate);
      if (list) {
        list.push(issue);
      } else {
        map.set(issue.dueDate, [issue]);
      }
    }
    return map;
  }, [data?.issues]);

  if (isPending || !today || !anchor || !selectedDate) {
    return (
      <LoadingSwap loading skeleton={<CalendarSkeleton />}>
        {null}
      </LoadingSwap>
    );
  }

  if (isError || !data) {
    return (
      <LoadingSwap loading={false} skeleton={<CalendarSkeleton />}>
        <div className="page-blocks px-gutter py-10">
          <div className="mx-auto max-w-2xl rounded-2xl border bg-card">
            <ErrorState onRetry={() => void refetch()} />
          </div>
        </div>
      </LoadingSwap>
    );
  }

  const todayKey = toDateKey(today);
  const selectedKey = selectedDate;
  const anchorDate = startOfDay(anchor);
  const monthStart = new Date(
    anchorDate.getFullYear(),
    anchorDate.getMonth(),
    1
  );
  const gridStart = startOfWeek(monthStart);
  const weekStart = startOfWeek(anchorDate);

  const monthPrefix = `${monthStart.getFullYear()}-${String(
    monthStart.getMonth() + 1
  ).padStart(2, "0")}`;
  const weekStartKey = toDateKey(weekStart);
  const weekEndKey = toDateKey(addDays(weekStart, 6));

  const monthMeetings = data.meetings.filter((meeting) =>
    meeting.date.startsWith(monthPrefix)
  );
  const monthIssues = data.issues.filter((issue) =>
    issue.dueDate.startsWith(monthPrefix)
  );
  const weekMeetings = data.meetings.filter(
    (meeting) =>
      meeting.date >= weekStartKey && meeting.date <= weekEndKey
  );
  const weekIssues = data.issues.filter(
    (issue) => issue.dueDate >= weekStartKey && issue.dueDate <= weekEndKey
  );

  const subtitle =
    view === "month"
      ? `${monthIssues.length} 个问题本月到期 · ${monthMeetings.length} 场会议`
      : `${weekIssues.length} 个问题本周到期 · ${weekMeetings.length} 场会议`;
  const title =
    view === "month" ? monthTitle(monthStart) : weekTitle(weekStart);

  const selectedMeetings = meetingsByDate.get(selectedDate) ?? [];
  const selectedIssues = issuesByDate.get(selectedDate) ?? [];
  const selectedIsToday = selectedDate === todayKey;

  function selectDate(key: string) {
    setSelectedDate(key);
    if (view === "week") {
      setAnchor(parseDateKey(key));
    }
  }

  function navigate(step: -1 | 1) {
    setDirection(step);
    if (view === "month") {
      const next = new Date(
        monthStart.getFullYear(),
        monthStart.getMonth() + step,
        1
      );
      setAnchor(next);
      const selected = parseDateKey(selectedKey);
      if (
        selected.getFullYear() !== next.getFullYear() ||
        selected.getMonth() !== next.getMonth()
      ) {
        setSelectedDate(toDateKey(next));
      }
      return;
    }
    const base = parseDateKey(selectedKey);
    const next = addDays(base, step * 7);
    setAnchor(next);
    setSelectedDate(toDateKey(next));
  }

  function goToday() {
    if (view === "month") {
      const target = new Date(today.getFullYear(), today.getMonth(), 1);
      setDirection(
        target > monthStart ? 1 : target < monthStart ? -1 : 0
      );
    } else {
      const target = startOfWeek(today);
      setDirection(
        target > weekStart ? 1 : target < weekStart ? -1 : 0
      );
    }
    setAnchor(today);
    setSelectedDate(todayKey);
  }

  function handleViewChange(next: CalendarViewMode) {
    setDirection(0);
    setView(next);
    setAnchor(parseDateKey(selectedKey));
  }

  const periodKey = view === "month" ? monthPrefix : weekStartKey;

  const agendaContainer: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.04,
        duration: reduceMotion ? 0 : 0.18,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  const agendaItem: Variants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 6 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        type: "tween",
        duration: reduceMotion ? 0 : 0.22,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  const monthCells = Array.from({ length: 42 }, (_, index) =>
    addDays(gridStart, index)
  );
  const weekDays = Array.from({ length: 7 }, (_, index) =>
    addDays(weekStart, index)
  );

  function renderMeetingChip(meeting: Meeting) {
    return (
      <div
        key={meeting.id}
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

  function renderIssueChip(issue: CalendarIssue) {
    return (
      <Link
        key={issue.id}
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

  return (
    <LoadingSwap loading={false} skeleton={<CalendarSkeleton />}>
      <>
        <div className="page-blocks mx-auto w-full max-w-[1600px] space-y-[var(--gap)] px-gutter pt-4 pb-10 md:pt-5">
          <PageHeader
            title="日历"
          description={subtitle}
          actions={
            <Button size="sm" onClick={() => setNewIssueDate(selectedDate)}>
              <Plus weight="bold" />
              新建问题
            </Button>
          }
        />

        <div className="grid items-start gap-[var(--gap)] xl:grid-cols-[minmax(0,1fr)_320px]">
          <section className="min-w-0 overflow-hidden rounded-2xl border bg-card text-card-foreground">
            <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2.5 md:px-4">
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="size-7 bg-muted/60 text-muted-foreground hover:text-foreground"
                  aria-label={view === "month" ? "上个月" : "上一周"}
                  onClick={() => navigate(-1)}
                >
                  <CaretLeft weight="bold" className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="size-7 bg-muted/60 text-muted-foreground hover:text-foreground"
                  aria-label={view === "month" ? "下个月" : "下一周"}
                  onClick={() => navigate(1)}
                >
                  <CaretRight weight="bold" className="size-3.5" />
                </Button>
              </div>
              <h2 className="min-w-0 truncate text-base font-semibold tracking-tight">
                {title}
              </h2>
              <div className="ml-auto flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 px-2.5 text-xs"
                  onClick={goToday}
                >
                  今天
                </Button>
                <SegmentTabs
                  value={view}
                  onChange={handleViewChange}
                  items={[
                    { value: "month", label: "月" },
                    { value: "week", label: "周" },
                  ]}
                />
              </div>
            </div>

            <motion.div
              initial={false}
              animate={{ height: bodyHeight }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: "tween", duration: 0.28, ease: EASE_OUT_SOFT }
              }
              className="overflow-hidden"
            >
              <div ref={bodyMeasureRef}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${view}-${periodKey}`}
                    initial={
                      reduceMotion
                        ? false
                        : { opacity: 0, x: direction * 14 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={{
                      opacity: 0,
                      x: direction * -10,
                      transition: {
                        duration: reduceMotion ? 0 : 0.08,
                        ease: EASE_IN_SOFT,
                      },
                    }}
                    transition={{
                      type: "tween",
                      duration: reduceMotion ? 0 : 0.2,
                      ease: EASE_OUT_SOFT,
                    }}
                  >
            {view === "month" ? (
              <>
                <div className="grid grid-cols-7 border-b text-[11px] font-medium text-muted-foreground">
                  {WEEKDAYS_FULL.map((label, index) => (
                    <div
                      key={label}
                      className="px-2 py-1.5 text-center sm:text-left"
                    >
                      <span className="sm:hidden">
                        {WEEKDAYS_SHORT[index]}
                      </span>
                      <span className="hidden sm:inline">{label}</span>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7">
                  {monthCells.map((date, index) => {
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
                        onClick={() => selectDate(key)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            selectDate(key);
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
                              setNewIssueDate(key);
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
                              renderMeetingChip(event.meeting)
                            ) : (
                              renderIssueChip(event.issue)
                            )
                          )}
                          {extraCount > 0 ? (
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                selectDate(key);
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
            ) : (
              <div className="overflow-x-auto scrollbar-thin">
                <div className="min-w-[760px]">
                  <div className="grid grid-cols-7 border-b">
                    {weekDays.map((day, index) => {
                      const key = toDateKey(day);
                      const isSelected = key === selectedDate;
                      const isToday = key === todayKey;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => selectDate(key)}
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
                    {weekDays.map((day) => {
                      const key = toDateKey(day);
                      const isSelected = key === selectedDate;
                      const dayMeetings = meetingsByDate.get(key) ?? [];
                      const dayIssues = issuesByDate.get(key) ?? [];
                      return (
                        <div
                          key={key}
                          onClick={() => selectDate(key)}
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
                                setNewIssueDate(key);
                              }}
                              className="inline-flex size-6 shrink-0 items-center justify-center rounded-2xl text-muted-foreground opacity-0 transition-all outline-none hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/30 group-hover/day:opacity-100"
                            >
                              <Plus weight="bold" className="size-3" />
                            </button>
                          </div>

                          {dayMeetings.map((meeting) => {
                            const attendees = meeting.memberIds.flatMap(
                              (id) => {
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
                              }
                            );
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
                                    <AvatarStack
                                      members={attendees}
                                      max={2}
                                      size="size-4"
                                    />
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
                                  <CheckCircle
                                    weight="fill"
                                    className="size-3 shrink-0"
                                  />
                                ) : (
                                  <Circle
                                    weight="bold"
                                    className="size-3 shrink-0"
                                  />
                                )}
                                <span className="font-mono">{issue.code}</span>
                              </span>
                              <span className="line-clamp-2 text-xs font-medium">
                                {issue.title}
                              </span>
                            </Link>
                          ))}

                          {dayMeetings.length === 0 &&
                          dayIssues.length === 0 ? (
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
            )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </section>

          <section className="min-w-0 rounded-2xl border bg-card p-card text-card-foreground xl:sticky xl:top-[calc(var(--header-height)+1rem)]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selectedDate}
                variants={agendaContainer}
                initial={reduceMotion ? false : "hidden"}
                animate="show"
                exit={{
                  opacity: 0,
                  y: -4,
                  transition: {
                    duration: reduceMotion ? 0 : 0.08,
                    ease: EASE_IN_SOFT,
                  },
                }}
              >
            <motion.div
              variants={agendaItem}
              className="flex min-h-8 flex-wrap items-center justify-between gap-x-3 gap-y-2"
            >
              <div className="min-w-0">
                <h2 className="truncate text-base font-semibold tracking-tight">
                  {agendaTitle(selectedDate)}
                </h2>
                <p className="truncate text-xs text-muted-foreground">
                  {[
                    `${selectedMeetings.length} 场会议`,
                    `${selectedIssues.length} 个问题到期`,
                    ...(selectedIsToday ? ["今天"] : []),
                  ].join(" · ")}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                className="size-7 text-muted-foreground hover:text-foreground"
                aria-label="在这一天新建问题"
                onClick={() => setNewIssueDate(selectedDate)}
              >
                <Plus weight="bold" className="size-3.5" />
              </Button>
            </motion.div>

            <div className="mt-4 flex flex-col gap-4">
              <motion.section variants={agendaItem}>
                <h3 className="label-caps mb-2">会议</h3>
                {selectedMeetings.length === 0 ? (
                  <p className="py-2 text-xs text-muted-foreground">
                    这一天没有会议
                  </p>
                ) : (
                  <ul className="flex flex-col divide-y">
                    {selectedMeetings.map((meeting) => {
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
                        <li
                          key={meeting.id}
                          className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0"
                        >
                          <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-violet" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="min-w-0 flex-1 truncate text-sm font-medium">
                                {meeting.title}
                              </p>
                              {attendees.length > 0 ? (
                                <AvatarStack
                                  members={attendees}
                                  max={3}
                                  size="size-5"
                                />
                              ) : null}
                            </div>
                            <p className="mt-0.5 flex items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                              {meeting.start} – {meeting.end}
                              <span className="text-subtle-foreground">·</span>
                              <MapPin className="size-3 shrink-0 text-subtle-foreground" />
                              <span className="truncate">{meeting.location}</span>
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </motion.section>

              <motion.section variants={agendaItem}>
                <h3 className="label-caps mb-2">到期问题</h3>
                {selectedIssues.length === 0 ? (
                  <p className="py-2 text-xs text-muted-foreground">
                    这一天没有到期问题
                  </p>
                ) : (
                  <ul className="-mx-1.5 flex flex-col">
                    {selectedIssues.map((issue) => {
                      const assignee = memberMap.get(issue.assigneeId);
                      return (
                        <li key={issue.id}>
                          <Link
                            href={`/projects/${issue.projectSlug}`}
                            className="flex h-10 items-center gap-2 rounded-xl px-1.5 transition-colors hover:bg-muted"
                          >
                            {issue.done ? (
                              <CheckCircle
                                weight="fill"
                                className="size-4 shrink-0 text-green"
                              />
                            ) : (
                              <Circle
                                weight="bold"
                                className={cn(
                                  "size-4 shrink-0",
                                  priorityMeta[issue.priority].className
                                )}
                              />
                            )}
                            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                              {issue.code}
                            </span>
                            <span
                              className={cn(
                                "min-w-0 flex-1 truncate text-sm",
                                issue.done &&
                                  "text-muted-foreground line-through"
                              )}
                            >
                              {issue.title}
                            </span>
                            <MemberAvatar
                              name={assignee?.name ?? "未分配"}
                              src={assignee?.avatar}
                              className="size-5"
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </motion.section>
            </div>
              </motion.div>
            </AnimatePresence>
          </section>
        </div>
      </div>

        <NewIssueDialog
          open={newIssueDate !== null}
          onOpenChange={(open) => {
            if (!open) setNewIssueDate(null);
          }}
          defaultDueDate={newIssueDate ?? selectedDate}
          onCreated={(issue) => {
            setSelectedDate(issue.dueDate);
            setAnchor(parseDateKey(issue.dueDate));
          }}
        />
      </>
    </LoadingSwap>
  );
}
