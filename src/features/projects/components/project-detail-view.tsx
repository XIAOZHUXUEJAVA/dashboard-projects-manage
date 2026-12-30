"use client";

import Link from "next/link";
import {
  CaretLeft,
  CheckCircle,
  Flag,
  FolderOpen,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingSwap } from "@/components/shared/loading-swap";
import { MemberAvatar } from "@/components/shared/member-avatar";
import {
  HealthBadge,
  priorityMeta,
  StatusBadge,
  statusMeta,
} from "@/components/shared/status-badge";
import { pastelToneClass } from "@/components/shared/tone";
import { useCalendarQuery } from "@/features/calendar/queries";
import { useMembersQuery } from "@/features/members/queries";
import { useProjectsQuery } from "@/features/projects/queries";
import {
  daysBetween,
  formatDateLong,
  formatDateShort,
  parseDateKey,
} from "@/lib/date";
import { useToday } from "@/lib/use-today";
import { cn } from "@/lib/utils";

function remainingLabel(
  targetDate: string,
  completed: boolean,
  today: Date
) {
  if (completed) return "已完成";
  const days = daysBetween(today, parseDateKey(targetDate));
  if (days === 0) return "今天到期";
  if (days > 0) return `剩余 ${days} 天`;
  return `逾期 ${Math.abs(days)} 天`;
}

function DetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-[var(--gap)] px-gutter pt-4 pb-10 md:pt-5">
      <div className="flex items-center gap-3">
        <Skeleton className="size-11 rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-52" />
          <Skeleton className="h-4 w-72" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-24 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-[var(--gap)] xl:grid-cols-12">
        <Skeleton className="h-80 rounded-2xl xl:col-span-8" />
        <Skeleton className="h-80 rounded-2xl xl:col-span-4" />
      </div>
    </div>
  );
}

export function ProjectDetailView({ slug }: { slug: string }) {
  const { data, isPending, isError, refetch } = useProjectsQuery();
  const { data: membersData } = useMembersQuery();
  const { data: calendarData, isPending: calendarPending } =
    useCalendarQuery();
  const today = useToday();

  if (isPending || !today) {
    return (
      <LoadingSwap loading skeleton={<DetailSkeleton />}>
        {null}
      </LoadingSwap>
    );
  }

  if (isError || !data) {
    return (
      <LoadingSwap loading={false} skeleton={<DetailSkeleton />}>
        <div className="page-blocks px-gutter py-10">
          <div className="mx-auto max-w-2xl rounded-2xl border bg-card">
            <ErrorState onRetry={() => void refetch()} />
          </div>
        </div>
      </LoadingSwap>
    );
  }

  const project = data.items.find((item) => item.slug === slug);

  if (!project) {
    return (
      <LoadingSwap loading={false} skeleton={<DetailSkeleton />}>
        <div className="page-blocks px-gutter py-16">
          <div className="mx-auto flex max-w-md flex-col items-center gap-2 rounded-2xl border bg-card p-4 py-12 text-center">
            <div className="mb-1 flex size-10 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <FolderOpen weight="fill" className="size-5" />
            </div>
            <p className="text-sm font-medium">未找到该项目</p>
            <p className="text-xs text-muted-foreground">
              它可能已被删除，或链接中的标识有误。
            </p>
            <Button
              size="sm"
              className="mt-2"
              nativeButton={false}
              render={<Link href="/projects" />}
            >
              返回项目列表
            </Button>
          </div>
        </div>
      </LoadingSwap>
    );
  }

  const memberMap = new Map(
    (membersData?.items ?? []).map((member) => [member.id, member])
  );
  const lead = memberMap.get(project.leadId);
  const priority = priorityMeta[project.priority];
  const issues = (calendarData?.issues ?? [])
    .filter((issue) => issue.projectId === project.id)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const issuePercent =
    project.issuesTotal > 0
      ? Math.round((project.issuesDone / project.issuesTotal) * 100)
      : 0;
  const remaining = remainingLabel(
    project.targetDate,
    project.status === "completed",
    today
  );

  return (
    <LoadingSwap loading={false} skeleton={<DetailSkeleton />}>
      <div className="page-blocks mx-auto w-full max-w-[1400px] space-y-[var(--gap)] px-gutter pt-4 pb-10 md:pt-5">
        <div>
        <Link
          href="/projects"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <CaretLeft weight="bold" className="size-3" />
          全部项目
        </Link>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-[10px] font-mono text-xs font-semibold",
                pastelToneClass[project.tone]
              )}
            >
              {project.code}
            </span>
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight">
                {project.name}
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {project.description}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <StatusBadge status={project.status} />
            <HealthBadge health={project.health} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
        <div className="flex flex-col gap-2 rounded-2xl border bg-card p-3 md:p-4">
          <span className="text-xs text-muted-foreground">整体进度</span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-semibold tracking-tight tabular-nums">
              {project.progress}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-track">
            <div
              className="h-full rounded-full bg-violet"
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>
        <div className="flex flex-col gap-2 rounded-2xl border bg-card p-3 md:p-4">
          <span className="text-xs text-muted-foreground">已完成问题</span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-semibold tracking-tight tabular-nums">
              {project.issuesDone}
            </span>
            <span className="text-sm text-muted-foreground tabular-nums">
              / {project.issuesTotal}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-track">
            <div
              className="h-full rounded-full bg-green"
              style={{ width: `${issuePercent}%` }}
            />
          </div>
        </div>
        <div className="flex flex-col gap-2 rounded-2xl border bg-card p-3 md:p-4">
          <span className="text-xs text-muted-foreground">负责人</span>
          <div className="flex items-center gap-2">
            <MemberAvatar
              name={lead?.name ?? "未分配"}
              src={lead?.avatar}
              className="size-7"
              online={lead?.online}
            />
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">
                {lead?.name ?? "未分配"}
              </div>
              <div className="truncate text-[11px] text-muted-foreground">
                {lead?.role ?? "—"}
              </div>
            </div>
          </div>
          <div className="truncate text-[11px] text-subtle-foreground">
            {lead?.city ?? "—"}
          </div>
        </div>
        <div className="flex flex-col gap-2 rounded-2xl border bg-card p-3 md:p-4">
          <span className="text-xs text-muted-foreground">目标日期</span>
          <div className="text-sm font-medium tabular-nums">
            {formatDateLong(project.targetDate)}
          </div>
          <div
            className={cn(
              "text-[11px]",
              project.status === "completed"
                ? "text-muted-foreground"
                : remaining.startsWith("逾期")
                  ? "text-tone-red-foreground"
                  : "text-muted-foreground"
            )}
          >
            {remaining}
          </div>
        </div>
      </div>

      <div className="grid gap-[var(--gap)] xl:grid-cols-12">
        <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 p-card pb-3">
            <div className="min-w-0">
              <h2 className="text-base font-semibold tracking-tight">
                到期问题
              </h2>
              <p className="text-[11px] text-muted-foreground">
                来自团队日历中属于该项目的待办与已完成问题
              </p>
            </div>
            <Link
              href="/calendar"
              className="text-xs font-medium text-violet hover:underline"
            >
              在日历中查看
            </Link>
          </div>
          <div className="min-w-0 flex-1">
            {calendarPending ? (
              <div className="space-y-2 px-4 pb-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-9 w-full rounded-xl" />
                ))}
              </div>
            ) : issues.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted-foreground">
                该项目暂无到期问题
              </p>
            ) : (
              <ul className="flex flex-col px-2 pb-2">
                {issues.map((issue) => {
                  const assignee = memberMap.get(issue.assigneeId);
                  return (
                    <li
                      key={issue.id}
                      className="flex h-11 items-center gap-2.5 rounded-xl px-2.5 transition-colors hover:bg-muted/60"
                    >
                      <CheckCircle
                        weight="fill"
                        className={cn(
                          "size-4 shrink-0",
                          issue.done
                            ? "text-green"
                            : priorityMeta[issue.priority].className
                        )}
                      />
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
                      <span className="hidden shrink-0 text-xs text-muted-foreground tabular-nums sm:inline">
                        {formatDateShort(issue.dueDate)}
                      </span>
                      <MemberAvatar
                        name={assignee?.name ?? "未分配"}
                        src={assignee?.avatar}
                        className="size-5"
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        <aside className="min-w-0 rounded-2xl border bg-card p-card xl:col-span-4">
          <div className="flex min-h-8 items-center justify-between gap-3">
            <h2 className="text-base font-semibold tracking-tight">项目信息</h2>
          </div>
          <dl className="mt-2 flex flex-col">
            <div className="flex items-center justify-between gap-3 border-b py-2.5 text-sm">
              <dt className="text-xs text-muted-foreground">负责人</dt>
              <dd className="flex min-w-0 items-center gap-1.5">
                <MemberAvatar
                  name={lead?.name ?? "未分配"}
                  src={lead?.avatar}
                  className="size-5"
                />
                <span className="truncate text-xs font-medium">
                  {lead?.name ?? "未分配"}
                </span>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b py-2.5 text-sm">
              <dt className="text-xs text-muted-foreground">优先级</dt>
              <dd className="flex items-center gap-1.5 text-xs">
                <Flag
                  weight="fill"
                  className={cn("size-3.5", priority.className)}
                />
                {priority.label}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b py-2.5 text-sm">
              <dt className="text-xs text-muted-foreground">状态</dt>
              <dd>
                <StatusBadge status={project.status} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b py-2.5 text-sm">
              <dt className="text-xs text-muted-foreground">健康度</dt>
              <dd>
                <HealthBadge health={project.health} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b py-2.5 text-sm">
              <dt className="text-xs text-muted-foreground">目标日期</dt>
              <dd className="text-xs tabular-nums">
                {formatDateLong(project.targetDate)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <dt className="text-xs text-muted-foreground">项目代号</dt>
              <dd className="font-mono text-xs">{project.code}</dd>
            </div>
          </dl>
          <div className="mt-3 border-t pt-3 text-xs leading-relaxed text-muted-foreground">
            当前状态为
            <span className="mx-1 font-medium text-foreground">
              {statusMeta[project.status].label}
            </span>
            ，可在项目列表中通过行尾菜单快速切换。
          </div>
        </aside>
      </div>
      </div>
    </LoadingSwap>
  );
}
