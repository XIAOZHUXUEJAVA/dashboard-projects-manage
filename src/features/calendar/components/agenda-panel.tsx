"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import { CheckCircle, Circle, MapPin, Plus } from "@phosphor-icons/react";
import { AvatarStack, PersonAvatar } from "@/components/shared/person-avatar";
import { priorityMeta } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import type { Member } from "@/features/members/schema";
import { EASE_IN_SOFT, EASE_OUT_SOFT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { agendaTitle } from "../format";
import type { CalendarIssue, Meeting } from "../schema";

export function AgendaPanel({
  dateKey,
  meetings,
  issues,
  isToday,
  memberMap,
  onNewIssue,
}: {
  dateKey: string;
  meetings: Meeting[];
  issues: CalendarIssue[];
  isToday: boolean;
  memberMap: Map<string, Member>;
  onNewIssue: (key: string) => void;
}) {
  const reduceMotion = useReducedMotion();

  const agendaContainer: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.04,
        duration: reduceMotion ? 0 : 0.18,
        ease: EASE_OUT_SOFT,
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
        ease: EASE_OUT_SOFT,
      },
    },
  };

  return (
    <section className="min-w-0 rounded-2xl border bg-card p-card text-card-foreground xl:sticky xl:top-[calc(var(--header-height)+1rem)]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={dateKey}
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
                {agendaTitle(dateKey)}
              </h2>
              <p className="truncate text-xs text-muted-foreground">
                {[
                  `${meetings.length} 场会议`,
                  `${issues.length} 个问题到期`,
                  ...(isToday ? ["今天"] : []),
                ].join(" · ")}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              className="size-7 text-muted-foreground hover:text-foreground"
              aria-label="在这一天新建问题"
              onClick={() => onNewIssue(dateKey)}
            >
              <Plus weight="bold" className="size-3.5" />
            </Button>
          </motion.div>

          <div className="mt-4 flex flex-col gap-4">
            <motion.section variants={agendaItem}>
              <h3 className="label-caps mb-2">会议</h3>
              {meetings.length === 0 ? (
                <p className="py-2 text-xs text-muted-foreground">
                  这一天没有会议
                </p>
              ) : (
                <ul className="flex flex-col divide-y">
                  {meetings.map((meeting) => {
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
              {issues.length === 0 ? (
                <p className="py-2 text-xs text-muted-foreground">
                  这一天没有到期问题
                </p>
              ) : (
                <ul className="-mx-1.5 flex flex-col">
                  {issues.map((issue) => {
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
                              issue.done && "text-muted-foreground line-through"
                            )}
                          >
                            {issue.title}
                          </span>
                          <PersonAvatar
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
  );
}
