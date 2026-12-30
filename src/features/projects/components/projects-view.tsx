"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowSquareOut,
  ArrowUpRight,
  CaretDown,
  CaretRight,
  CaretUpDown,
  Check,
  DotsThree,
  Flag,
  LinkSimple,
  MagnifyingGlass,
  Plus,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingSwap } from "@/components/shared/loading-swap";
import { MemberAvatar } from "@/components/shared/member-avatar";
import { PageHeader } from "@/components/shared/page-header";
import { SegmentTabs } from "@/components/shared/segment-tabs";
import {
  HealthBadge,
  priorityMeta,
  statusMeta,
} from "@/components/shared/status-badge";
import { pastelToneClass } from "@/components/shared/tone";
import { useMembersQuery } from "@/features/members/queries";
import { NewProjectDialog } from "@/features/projects/components/new-project-dialog";
import {
  useProjectsQuery,
  useUpdateProjectMutation,
} from "@/features/projects/queries";
import type {
  Project,
  ProjectHealth,
  ProjectStatus,
} from "@/features/projects/schema";
import { ApiError } from "@/lib/api-client";
import {
  daysBetween,
  formatDateLong,
  formatDateShort,
  parseDateKey,
} from "@/lib/date";
import { useToday } from "@/lib/use-today";
import { cn } from "@/lib/utils";

type GroupBy = "status" | "lead" | "health";

const EASE_OUT_SOFT = [0.22, 1, 0.36, 1] as const;
const EASE_IN_SOFT = [0.4, 0, 1, 1] as const;
const PROJECT_ROW_GRID =
  "grid grid-cols-[minmax(220px,1.6fr)_84px_84px_128px_128px_60px_104px_48px] items-center";
type StatusFilter = ProjectStatus | "all";
type ViewMode = "list" | "grid";

const statusOrder: ProjectStatus[] = [
  "planned",
  "active",
  "paused",
  "completed",
];

const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "全部状态" },
  ...statusOrder.map((status) => ({
    value: status as StatusFilter,
    label: statusMeta[status].label,
  })),
];

const healthLabels: Record<ProjectHealth, string> = {
  on_track: "正常",
  at_risk: "有风险",
  off_track: "偏离",
};

const healthOrder: ProjectHealth[] = ["on_track", "at_risk", "off_track"];

const groupOptions: { value: GroupBy; label: string }[] = [
  { value: "status", label: "状态" },
  { value: "lead", label: "负责人" },
  { value: "health", label: "健康度" },
];

const filterTriggerClass =
  "flex h-8 items-center gap-1.5 rounded-2xl border bg-card px-3 text-sm whitespace-nowrap outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring/30 data-popup-open:ring-2 data-popup-open:ring-ring/30";

function ProgressRing({
  value,
  animate,
}: {
  value: number;
  animate: boolean;
}) {
  const radius = 6;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const [shown, setShown] = useState(!animate);

  useEffect(() => {
    if (!animate) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setShown(true));
    });
    return () => cancelAnimationFrame(frame);
  }, [animate]);

  return (
    <svg viewBox="0 0 16 16" className="size-4 -rotate-90" aria-hidden="true">
      <circle
        cx="8"
        cy="8"
        r={radius}
        fill="none"
        stroke="var(--track)"
        strokeWidth="2"
      />
      <circle
        cx="8"
        cy="8"
        r={radius}
        fill="none"
        stroke="var(--violet)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={circumference}
        className={cn(
          "transition-[stroke-dashoffset] duration-[650ms] ease-[var(--ease-out-soft)] motion-reduce:transition-none",
          !animate && "transition-none"
        )}
        style={{
          strokeDashoffset: shown
            ? circumference * (1 - clamped / 100)
            : circumference,
        }}
      />
    </svg>
  );
}

function targetMeta(project: Project, today: Date) {
  if (project.status === "completed") {
    return { label: "已完成", className: "text-muted-foreground" };
  }
  const days = daysBetween(today, parseDateKey(project.targetDate));
  if (days === 0) {
    return { label: "今天到期", className: "text-tone-amber-foreground" };
  }
  if (days > 0) {
    return {
      label: `剩余 ${days} 天`,
      className:
        days <= 14 ? "text-tone-amber-foreground" : "text-muted-foreground",
    };
  }
  return {
    label: `逾期 ${Math.abs(days)} 天`,
    className: "text-tone-red-foreground",
  };
}

type Group = {
  key: string;
  label: string;
  projects: Project[];
};

function ProjectsSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-[var(--gap)] px-gutter pt-4 pb-10 md:pt-5">
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-4 w-52" />
        </div>
        <Skeleton className="h-8 w-28 rounded-xl" />
      </div>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-56 rounded-xl" />
            <Skeleton className="h-8 w-20 rounded-xl" />
            <Skeleton className="h-8 w-20 rounded-xl" />
          </div>
          <Skeleton className="h-8 w-28 rounded-xl" />
        </div>
        <div className="divide-y overflow-hidden rounded-2xl border bg-card">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex h-14 items-center gap-4 px-4"
            >
              <Skeleton className="size-8 rounded-[10px]" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-40" />
                <Skeleton className="h-3 w-56" />
              </div>
              <Skeleton className="h-6 w-16 rounded-lg" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProjectsView() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { data, isPending, isError, refetch } = useProjectsQuery();
  const { data: membersData } = useMembersQuery();
  const updateProject = useUpdateProjectMutation();
  const today = useToday();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [groupBy, setGroupBy] = useState<GroupBy>("status");
  const [view, setView] = useState<ViewMode>("list");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [chartsAnimating, setChartsAnimating] = useState(true);
  const hasData = Boolean(data);

  useEffect(() => {
    if (!hasData) return;
    if (reduceMotion) {
      setChartsAnimating(false);
      return;
    }
    const timer = window.setTimeout(() => setChartsAnimating(false), 900);
    return () => window.clearTimeout(timer);
  }, [hasData, reduceMotion]);

  const chartAnimate = chartsAnimating && !reduceMotion;

  const members = membersData?.items;
  const memberMap = useMemo(
    () => new Map((members ?? []).map((member) => [member.id, member])),
    [members]
  );

  const allProjects = data?.items ?? [];

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return allProjects.filter((project) => {
      const matchesStatus =
        statusFilter === "all" || project.status === statusFilter;
      const matchesQuery =
        !keyword ||
        project.name.toLowerCase().includes(keyword) ||
        project.code.toLowerCase().includes(keyword) ||
        project.description.toLowerCase().includes(keyword);
      return matchesStatus && matchesQuery;
    });
  }, [allProjects, statusFilter, query]);

  const groups = useMemo<Group[]>(() => {
    if (groupBy === "status") {
      return statusOrder
        .map((status) => ({
          key: status,
          label: statusMeta[status].label,
          projects: filtered.filter((project) => project.status === status),
        }))
        .filter((group) => group.projects.length > 0);
    }
    if (groupBy === "health") {
      return healthOrder
        .map((health) => ({
          key: health,
          label: healthLabels[health],
          projects: filtered.filter((project) => project.health === health),
        }))
        .filter((group) => group.projects.length > 0);
    }
    const buckets = new Map<string, Project[]>();
    for (const project of filtered) {
      const bucket = buckets.get(project.leadId);
      if (bucket) {
        bucket.push(project);
      } else {
        buckets.set(project.leadId, [project]);
      }
    }
    return [...buckets.entries()]
      .map(([leadId, items]) => ({
        key: leadId,
        label: memberMap.get(leadId)?.name ?? "未分配",
        projects: items,
      }))
      .sort((a, b) => a.label.localeCompare(b.label, "zh-Hans-CN"));
  }, [filtered, groupBy, memberMap]);

  function toggleGroup(key: string) {
    const id = `${groupBy}:${key}`;
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function isCollapsed(key: string) {
    return Boolean(collapsed[`${groupBy}:${key}`]);
  }

  async function copyLink(project: Project) {
    const url = `${window.location.origin}/projects/${project.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("项目链接已复制");
    } catch {
      toast.error("复制失败，请稍后重试");
    }
  }

  async function changeStatus(project: Project, status: ProjectStatus) {
    try {
      await updateProject.mutateAsync({ id: project.id, input: { status } });
      toast.success(`已将「${project.name}」设为${statusMeta[status].label}`);
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "更新失败，请稍后重试"
      );
    }
  }

  if (isPending || !today) {
    return (
      <LoadingSwap loading skeleton={<ProjectsSkeleton />}>
        {null}
      </LoadingSwap>
    );
  }

  if (isError || !data) {
    return (
      <LoadingSwap loading={false} skeleton={<ProjectsSkeleton />}>
        <div className="page-blocks px-gutter py-10">
          <div className="mx-auto max-w-2xl rounded-2xl border bg-card">
            <ErrorState onRetry={() => void refetch()} />
          </div>
        </div>
      </LoadingSwap>
    );
  }

  const activeCount = allProjects.filter(
    (project) => project.status === "active"
  ).length;

  return (
    <LoadingSwap loading={false} skeleton={<ProjectsSkeleton />}>
      <>
        <div className="page-blocks mx-auto w-full max-w-[1600px] space-y-[var(--gap)] px-gutter pt-4 pb-10 md:pt-5">
          <PageHeader
            title="项目"
          description={`${activeCount} 个进行中 · 共 ${allProjects.length} 个项目`}
          actions={
            <Button size="sm" onClick={() => setNewProjectOpen(true)}>
              <Plus weight="bold" />
              新建项目
            </Button>
          }
        />

        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <label className="flex h-8 w-full items-center gap-2 rounded-2xl border bg-card px-2.5 sm:w-56">
                <MagnifyingGlass className="size-3.5 shrink-0 text-subtle-foreground" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="搜索项目…"
                  aria-label="搜索项目"
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-subtle-foreground"
                />
              </label>

              <DropdownMenu>
                <DropdownMenuTrigger
                  className={filterTriggerClass}
                  aria-label="按状态筛选"
                >
                  {statusFilter === "all" ? (
                    <span className="text-xs text-muted-foreground">状态</span>
                  ) : (
                    <span className="text-xs">
                      {statusMeta[statusFilter].label}
                    </span>
                  )}
                  <CaretUpDown className="size-3.5 text-subtle-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="min-w-40 p-1">
                  {statusFilters.map((option) => (
                    <DropdownMenuItem
                      key={option.value}
                      onClick={() => setStatusFilter(option.value)}
                      className="h-8 gap-2 px-2.5 text-xs"
                    >
                      <span className="flex-1">{option.label}</span>
                      {statusFilter === option.value ? (
                        <Check weight="bold" className="size-3.5" />
                      ) : null}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger
                  className={filterTriggerClass}
                  aria-label="选择分组方式"
                >
                  <span className="text-xs text-muted-foreground">分组</span>
                  <span className="text-xs">
                    {groupOptions.find((option) => option.value === groupBy)
                      ?.label ?? "状态"}
                  </span>
                  <CaretDown weight="bold" className="size-3.5 text-subtle-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="min-w-40 p-1">
                  {groupOptions.map((option) => (
                    <DropdownMenuItem
                      key={option.value}
                      onClick={() => setGroupBy(option.value)}
                      className="h-8 gap-2 px-2.5 text-xs"
                    >
                      <span className="flex-1">{option.label}</span>
                      {groupBy === option.value ? (
                        <Check weight="bold" className="size-3.5" />
                      ) : null}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <SegmentTabs
              className="bg-track"
              value={view}
              onChange={setView}
              items={[
                { value: "list", label: "列表" },
                { value: "grid", label: "网格" },
              ]}
            />
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${view}-${statusFilter}-${groupBy}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                y: -4,
                transition: {
                  duration: reduceMotion ? 0 : 0.12,
                  ease: EASE_IN_SOFT,
                },
              }}
              transition={{
                type: "tween",
                duration: reduceMotion ? 0 : 0.22,
                ease: EASE_OUT_SOFT,
              }}
              className="min-w-0"
            >
              {view === "list" ? (
                <div className="min-w-0 overflow-x-auto rounded-2xl border bg-card scrollbar-thin">
                  {groups.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-1 px-4 py-14 text-center">
                      <p className="text-sm font-medium">没有符合条件的项目</p>
                      <p className="text-xs text-muted-foreground">
                        试试调整搜索关键词或筛选条件
                      </p>
                    </div>
                  ) : (
                    <div
                      role="table"
                      aria-label="项目列表"
                      className="min-w-[880px] text-sm"
                    >
                      <div role="rowgroup">
                        <div
                          role="row"
                          className={cn(
                            PROJECT_ROW_GRID,
                            "border-b text-left text-xs text-muted-foreground"
                          )}
                        >
                          <div
                            role="columnheader"
                            className="py-2.5 pr-3 pl-4 font-medium"
                          >
                            名称
                          </div>
                          <div
                            role="columnheader"
                            className="px-3 font-medium"
                          >
                            健康度
                          </div>
                          <div
                            role="columnheader"
                            className="px-3 font-medium"
                          >
                            优先级
                          </div>
                          <div
                            role="columnheader"
                            className="px-3 font-medium"
                          >
                            负责人
                          </div>
                          <div
                            role="columnheader"
                            className="px-3 font-medium"
                          >
                            目标日期
                          </div>
                          <div
                            role="columnheader"
                            className="px-3 font-medium"
                          >
                            问题
                          </div>
                          <div
                            role="columnheader"
                            className="px-3 font-medium"
                          >
                            进度
                          </div>
                          <div role="columnheader" className="pr-3" />
                        </div>
                      </div>
                      {groups.map((group) => {
                        const collapsedGroup = isCollapsed(group.key);
                        return (
                          <div role="rowgroup" key={group.key}>
                            <div role="row" className="border-b bg-tray/70">
                              <div role="rowheader">
                                <button
                                  type="button"
                                  aria-expanded={!collapsedGroup}
                                  onClick={() => toggleGroup(group.key)}
                                  className="flex h-9 w-full items-center gap-2 px-4 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted"
                                >
                                  <CaretRight
                                    weight="bold"
                                    className={cn(
                                      "size-3 text-muted-foreground transition-transform duration-200 ease-[var(--ease-out-soft)]",
                                      !collapsedGroup && "rotate-90"
                                    )}
                                  />
                                  {group.label}
                                  <span className="rounded-md bg-muted px-1.5 text-[11px] text-muted-foreground tabular-nums">
                                    {group.projects.length}
                                  </span>
                                </button>
                              </div>
                            </div>
                            <div
                              role="presentation"
                              aria-hidden={collapsedGroup}
                              inert={collapsedGroup}
                              className="grid transition-[grid-template-rows] duration-300 ease-[var(--ease-out-soft)] motion-reduce:transition-none"
                              style={{
                                gridTemplateRows: collapsedGroup ? "0fr" : "1fr",
                              }}
                            >
                              <div className="min-h-0 overflow-hidden">
                                <div
                                  className={cn(
                                    "transition-opacity duration-200 ease-[var(--ease-out-soft)] motion-reduce:transition-none",
                                    collapsedGroup && "opacity-0"
                                  )}
                                >
                                  {group.projects.map((project) => {
                                    const lead = memberMap.get(project.leadId);
                                    const remaining = targetMeta(project, today);
                                    return (
                                      <div
                                        role="row"
                                        key={project.id}
                                        onClick={() =>
                                          router.push(
                                            `/projects/${project.slug}`
                                          )
                                        }
                                        className={cn(
                                          PROJECT_ROW_GRID,
                                          "group/row h-14 cursor-pointer border-b transition duration-200 ease-[var(--ease-out-soft)] last:border-0 hover:bg-muted/50 active:scale-[0.997] motion-reduce:transition-none motion-reduce:active:scale-100"
                                        )}
                                      >
                                        <div
                                          role="cell"
                                          className="min-w-0 py-2 pr-3 pl-4"
                                        >
                                          <div className="flex items-center gap-2.5">
                                            <span
                                              className={cn(
                                                "flex size-8 shrink-0 items-center justify-center rounded-[10px] font-mono text-[10px] font-semibold",
                                                pastelToneClass[project.tone]
                                              )}
                                            >
                                              {project.code}
                                            </span>
                                            <div className="min-w-0">
                                              <div className="flex items-center gap-1.5">
                                                <Link
                                                  href={`/projects/${project.slug}`}
                                                  onClick={(event) =>
                                                    event.stopPropagation()
                                                  }
                                                  className="truncate rounded-sm font-medium transition-colors duration-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 motion-reduce:transition-none"
                                                >
                                                  {project.name}
                                                </Link>
                                              </div>
                                              <div className="max-w-72 truncate text-xs text-muted-foreground">
                                                {project.description}
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                        <div
                                          role="cell"
                                          className="min-w-0 px-3"
                                        >
                                          <HealthBadge
                                            health={project.health}
                                          />
                                        </div>
                                        <div
                                          role="cell"
                                          className="min-w-0 px-3"
                                        >
                                          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                            <Flag
                                              weight="fill"
                                              className={cn(
                                                "size-3.5",
                                                priorityMeta[project.priority]
                                                  .className
                                              )}
                                            />
                                            <span className="truncate">
                                              {
                                                priorityMeta[project.priority]
                                                  .label
                                              }
                                            </span>
                                          </span>
                                        </div>
                                        <div
                                          role="cell"
                                          className="min-w-0 px-3"
                                        >
                                          <div className="flex items-center gap-2">
                                            <MemberAvatar
                                              name={lead?.name ?? "未分配"}
                                              src={lead?.avatar}
                                              className="size-[22px]"
                                            />
                                            <span className="truncate">
                                              {lead?.name ?? "未分配"}
                                            </span>
                                          </div>
                                        </div>
                                        <div
                                          role="cell"
                                          className="min-w-0 px-3 text-xs whitespace-nowrap tabular-nums"
                                        >
                                          <div>
                                            {formatDateLong(
                                              project.targetDate
                                            )}
                                          </div>
                                          <div
                                            className={cn(
                                              "text-[11px]",
                                              remaining.className
                                            )}
                                          >
                                            {remaining.label}
                                          </div>
                                        </div>
                                        <div
                                          role="cell"
                                          className="min-w-0 px-3 text-xs tabular-nums"
                                        >
                                          {project.issuesDone}
                                          <span className="text-muted-foreground">
                                            /{project.issuesTotal}
                                          </span>
                                        </div>
                                        <div
                                          role="cell"
                                          className="min-w-0 px-3"
                                        >
                                          <span className="inline-flex items-center gap-1.5 align-middle">
                                            <ProgressRing
                                              value={project.progress}
                                              animate={chartAnimate}
                                            />
                                            <span className="w-8 text-xs text-muted-foreground tabular-nums">
                                              {project.progress}%
                                            </span>
                                          </span>
                                        </div>
                                        <div
                                          role="cell"
                                          className="pr-3 text-right"
                                          onClick={(event) =>
                                            event.stopPropagation()
                                          }
                                        >
                                          <DropdownMenu>
                                            <DropdownMenuTrigger
                                              aria-label={`${project.name} 的操作`}
                                              className="inline-flex size-7 items-center justify-center rounded-xl text-muted-foreground transition duration-200 ease-[var(--ease-out-soft)] outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30 group-hover/row:bg-muted group-hover/row:text-foreground active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
                                            >
                                              <DotsThree
                                                weight="bold"
                                                className="size-4"
                                              />
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent
                                              align="end"
                                              className="min-w-44 p-1"
                                            >
                                              <DropdownMenuItem
                                                render={
                                                  <Link
                                                    href={`/projects/${project.slug}`}
                                                  />
                                                }
                                                className="h-8 px-2.5 text-xs"
                                              >
                                                <ArrowSquareOut />
                                                查看项目
                                              </DropdownMenuItem>
                                              <DropdownMenuItem
                                                onClick={() =>
                                                  void copyLink(project)
                                                }
                                                className="h-8 px-2.5 text-xs"
                                              >
                                                <LinkSimple />
                                                复制链接
                                              </DropdownMenuItem>
                                              <DropdownMenuSeparator />
                                              <DropdownMenuGroup>
                                                <DropdownMenuLabel className="px-2.5 py-1 text-[11px] text-muted-foreground">
                                                  更改状态
                                                </DropdownMenuLabel>
                                                {statusOrder.map((status) => (
                                                  <DropdownMenuItem
                                                    key={status}
                                                    disabled={
                                                      project.status ===
                                                        status ||
                                                      updateProject.isPending
                                                    }
                                                    onClick={() =>
                                                      void changeStatus(
                                                        project,
                                                        status
                                                      )
                                                    }
                                                    className="h-8 gap-2 px-2.5 text-xs"
                                                  >
                                                    <span className="flex-1">
                                                      {statusMeta[status].label}
                                                    </span>
                                                    {project.status ===
                                                    status ? (
                                                      <Check
                                                        weight="bold"
                                                        className="size-3.5"
                                                      />
                                                    ) : null}
                                                  </DropdownMenuItem>
                                                ))}
                                              </DropdownMenuGroup>
                                            </DropdownMenuContent>
                                          </DropdownMenu>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : groups.length === 0 ? (
                <div className="rounded-2xl border bg-card">
                  <div className="flex flex-col items-center justify-center gap-1 px-4 py-14 text-center">
                    <p className="text-sm font-medium">没有符合条件的项目</p>
                    <p className="text-xs text-muted-foreground">
                      试试调整搜索关键词或筛选条件
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {groups.map((group) => (
                    <section key={group.key}>
                      <div className="mb-2 flex items-center gap-2 px-1 text-xs font-medium text-foreground">
                        {group.label}
                        <span className="rounded-md bg-muted px-1.5 text-[11px] text-muted-foreground tabular-nums">
                          {group.projects.length}
                        </span>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {group.projects.map((project) => {
                          const lead = memberMap.get(project.leadId);
                          const remaining = targetMeta(project, today);
                          return (
                            <Link
                              key={project.id}
                              href={`/projects/${project.slug}`}
                              className="group/card flex flex-col gap-3 rounded-2xl border bg-card p-4 transition duration-200 ease-[var(--ease-out-soft)] hover:border-foreground/15 hover:bg-muted/30 active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 motion-reduce:transition-none motion-reduce:active:scale-100"
                            >
                              <div className="flex items-start gap-2.5">
                                <span
                                  className={cn(
                                    "flex size-9 shrink-0 items-center justify-center rounded-[10px] font-mono text-[10px] font-semibold",
                                    pastelToneClass[project.tone]
                                  )}
                                >
                                  {project.code}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="truncate text-sm font-medium">
                                    {project.name}
                                  </div>
                                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                    {project.description}
                                  </p>
                                </div>
                                <HealthBadge health={project.health} />
                              </div>

                              <div>
                                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                                  <span>进度</span>
                                  <span className="tabular-nums text-foreground">
                                    {project.progress}%
                                  </span>
                                </div>
                                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-track">
                                  <div
                                    className="h-full rounded-full bg-violet"
                                    style={{ width: `${project.progress}%` }}
                                  />
                                </div>
                              </div>

                              <div className="mt-auto flex items-center justify-between gap-2 border-t pt-3 text-xs">
                                <div className="flex min-w-0 items-center gap-1.5">
                                  <MemberAvatar
                                    name={lead?.name ?? "未分配"}
                                    src={lead?.avatar}
                                    className="size-5"
                                  />
                                  <span className="truncate text-muted-foreground">
                                    {lead?.name ?? "未分配"}
                                  </span>
                                </div>
                                <div className="flex shrink-0 items-center gap-3 text-muted-foreground tabular-nums">
                                  <span>
                                    {formatDateShort(project.targetDate)}
                                  </span>
                                  <span>
                                    {project.issuesDone}/{project.issuesTotal}
                                  </span>
                                  <ArrowUpRight
                                    aria-hidden="true"
                                    weight="bold"
                                    className="size-3.5 text-subtle-foreground/70 transition-colors duration-200 group-hover/card:text-foreground group-focus-visible:text-foreground motion-reduce:transition-none"
                                  />
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="px-1 text-xs text-muted-foreground">
            {filtered.length} 个项目
          </div>
        </div>
      </div>

        <NewProjectDialog
          open={newProjectOpen}
          onOpenChange={setNewProjectOpen}
        />
      </>
    </LoadingSwap>
  );
}
