"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingSwap } from "@/components/shared/loading-swap";
import { PageHeader } from "@/components/shared/page-header";
import { useCalendarQuery } from "@/features/calendar/queries";
import { useMembersQuery } from "@/features/members/queries";
import {
  addDays,
  parseDateKey,
  startOfDay,
  startOfWeek,
  toDateKey,
} from "@/lib/date";
import { EASE_IN_SOFT, EASE_OUT_SOFT } from "@/lib/motion";
import { PAGE_SHELL } from "@/lib/styles";
import type { CalendarViewMode } from "../constants";
import { monthTitle, weekTitle } from "../format";
import { useEventsByDate } from "../use-events-by-date";
import { AgendaPanel } from "./agenda-panel";
import { CalendarSkeleton } from "./calendar-skeleton";
import { CalendarToolbar } from "./calendar-toolbar";
import { MonthGrid } from "./month-grid";
import { NewIssueDialog } from "./new-issue-dialog";
import { WeekGrid } from "./week-grid";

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
      new Map((membersData?.items ?? []).map((member) => [member.id, member])),
    [membersData?.items]
  );

  const { meetingsByDate, issuesByDate } = useEventsByDate(data);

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
    (meeting) => meeting.date >= weekStartKey && meeting.date <= weekEndKey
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
      setDirection(target > monthStart ? 1 : target < monthStart ? -1 : 0);
    } else {
      const target = startOfWeek(today);
      setDirection(target > weekStart ? 1 : target < weekStart ? -1 : 0);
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

  const monthCells = Array.from({ length: 42 }, (_, index) =>
    addDays(gridStart, index)
  );
  const weekDays = Array.from({ length: 7 }, (_, index) =>
    addDays(weekStart, index)
  );

  return (
    <LoadingSwap loading={false} skeleton={<CalendarSkeleton />}>
      <>
        <div className={PAGE_SHELL}>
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
              <CalendarToolbar
                view={view}
                title={title}
                onPrev={() => navigate(-1)}
                onNext={() => navigate(1)}
                onToday={goToday}
                onViewChange={handleViewChange}
              />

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
                        <MonthGrid
                          cells={monthCells}
                          monthStart={monthStart}
                          todayKey={todayKey}
                          selectedDate={selectedDate}
                          meetingsByDate={meetingsByDate}
                          issuesByDate={issuesByDate}
                          onSelectDate={selectDate}
                          onNewIssue={setNewIssueDate}
                        />
                      ) : (
                        <WeekGrid
                          days={weekDays}
                          todayKey={todayKey}
                          selectedDate={selectedDate}
                          meetingsByDate={meetingsByDate}
                          issuesByDate={issuesByDate}
                          memberMap={memberMap}
                          onSelectDate={selectDate}
                          onNewIssue={setNewIssueDate}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            </section>

            <AgendaPanel
              dateKey={selectedDate}
              meetings={selectedMeetings}
              issues={selectedIssues}
              isToday={selectedIsToday}
              memberMap={memberMap}
              onNewIssue={setNewIssueDate}
            />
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
