"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { Flag, MagnifyingGlass } from "@phosphor-icons/react";
import { HealthBadge, priorityMeta } from "@/components/shared/status-badge";
import { SegmentTabs } from "@/components/shared/segment-tabs";
import { PersonAvatar } from "@/components/shared/person-avatar";
import { pastelToneClass } from "@/components/shared/tone";
import { useMembersQuery } from "@/features/members/queries";
import { EASE_OUT_SOFT } from "@/lib/motion";
import { TABLE_HEADER_ROW, TABLE_ROW } from "@/lib/styles";
import { cn } from "@/lib/utils";
import type { Project } from "@/features/projects/schema";

type Filter = "active" | "at_risk" | "all";

// 固定列宽，切换筛选时列不会随内容重排
const TRAY_ROW_GRID =
  "grid grid-cols-[minmax(200px,1fr)_88px_156px_96px_67px_78px_75px] items-center";

function formatTarget(date: string) {
  const [, month, day] = date.split("-");
  if (!month || !day) return date;
  return `${Number(month)}月${Number(day)}日`;
}

export function ProjectsTray({ projects }: { projects: Project[] }) {
  const reduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("active");
  const [query, setQuery] = useState("");
  const { data: membersData } = useMembersQuery();
  const memberMap = new Map((membersData?.items ?? []).map((m) => [m.id, m]));

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesFilter =
        filter === "all"
          ? true
          : filter === "active"
            ? project.status === "active"
            : project.health !== "on_track";
      const matchesQuery =
        !keyword ||
        project.name.toLowerCase().includes(keyword) ||
        project.code.toLowerCase().includes(keyword) ||
        project.description.toLowerCase().includes(keyword);
      return matchesFilter && matchesQuery;
    });
  }, [projects, filter, query]);

  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-lg border bg-card xl:col-span-8">
      <div className="flex flex-wrap items-center justify-between gap-2 p-card pb-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight">项目</h2>
          <p className="text-[11px] text-muted-foreground">
            {filtered.length} / {projects.length} 个项目
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <MagnifyingGlass className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-subtle-foreground" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索项目…"
              aria-label="搜索项目"
              className="h-8 w-36 rounded-lg border bg-muted/40 pr-2.5 pl-8 text-xs outline-none placeholder:text-subtle-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 sm:w-44"
            />
          </div>
          <SegmentTabs
            className="bg-track"
            value={filter}
            onChange={setFilter}
            items={[
              { value: "active", label: "进行中" },
              { value: "at_risk", label: "有风险" },
              { value: "all", label: "全部" },
            ]}
          />
        </div>
      </div>

      <div className="flex-1 overflow-x-auto scrollbar-thin">
        <div
          role="table"
          aria-label="项目列表"
          className="min-w-[760px] text-sm"
        >
          <div role="rowgroup">
            <div role="row" className={cn(TRAY_ROW_GRID, TABLE_HEADER_ROW)}>
              <div role="columnheader" className="px-4 py-2.5 font-medium">
                项目
              </div>
              <div role="columnheader" className="px-3 py-2.5 font-medium">
                负责人
              </div>
              <div role="columnheader" className="px-3 py-2.5 font-medium">
                进度
              </div>
              <div role="columnheader" className="px-3 py-2.5 font-medium">
                健康度
              </div>
              <div role="columnheader" className="px-3 py-2.5 font-medium">
                优先级
              </div>
              <div role="columnheader" className="px-3 py-2.5 font-medium">
                目标
              </div>
              <div
                role="columnheader"
                className="px-4 py-2.5 text-right font-medium"
              >
                问题
              </div>
            </div>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={filter}
              role="rowgroup"
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                y: -2,
                transition: { duration: reduceMotion ? 0 : 0.1 },
              }}
              transition={{
                type: "tween",
                duration: reduceMotion ? 0 : 0.2,
                ease: EASE_OUT_SOFT,
              }}
            >
              {filtered.map((project) => {
                const href = `/projects/${project.slug}`;
                const lead = memberMap.get(project.leadId);
                const priority = priorityMeta[project.priority];
                return (
                  <div
                    key={project.id}
                    role="row"
                    className={cn(TRAY_ROW_GRID, TABLE_ROW)}
                  >
                    <div role="cell" className="min-w-0 px-4 py-2">
                      <div className="flex items-center gap-3">
                        <Link
                          href={href}
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-[10px] font-mono text-[10px] font-semibold transition duration-200 ease-[var(--ease-out-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100",
                            pastelToneClass[project.tone]
                          )}
                        >
                          {project.code}
                        </Link>
                        <div className="min-w-0">
                          <Link
                            href={href}
                            className="block truncate rounded-sm font-medium transition-colors duration-200 group-hover/row:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 motion-reduce:transition-none"
                          >
                            {project.name}
                          </Link>
                          <span className="block truncate text-[11px] text-muted-foreground">
                            {project.description}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div role="cell" className="min-w-0 px-3 py-2">
                      <div className="flex items-center gap-1.5">
                        <PersonAvatar
                          name={lead?.name ?? "未分配"}
                          src={lead?.avatar}
                          className="size-[22px]"
                        />
                        <span className="truncate text-xs">
                          {lead?.name ?? "未分配"}
                        </span>
                      </div>
                    </div>
                    <div role="cell" className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-track">
                          <div
                            className="h-full rounded-full bg-violet"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                        <span className="text-xs tabular-nums text-muted-foreground">
                          {project.progress}%
                        </span>
                      </div>
                    </div>
                    <div role="cell" className="px-3 py-2">
                      <HealthBadge health={project.health} />
                    </div>
                    <div role="cell" className="px-3 py-2">
                      <span title={`优先级：${priority.label}`}>
                        <Flag
                          weight="fill"
                          className={cn("size-4", priority.className)}
                        />
                      </span>
                    </div>
                    <div
                      role="cell"
                      className="px-3 py-2 text-xs whitespace-nowrap text-muted-foreground tabular-nums"
                    >
                      {formatTarget(project.targetDate)}
                    </div>
                    <div
                      role="cell"
                      className="px-4 py-2 text-right text-xs whitespace-nowrap text-muted-foreground tabular-nums transition-colors duration-200 group-hover/row:text-foreground motion-reduce:transition-none"
                    >
                      {project.issuesDone}/{project.issuesTotal}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
        {filtered.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-muted-foreground">
            没有符合条件的项目
          </div>
        ) : null}
      </div>
    </div>
  );
}
