"use client";

import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react";
import { PersonAvatar } from "@/components/shared/person-avatar";
import { HealthBadge } from "@/components/shared/status-badge";
import { pastelToneClass } from "@/components/shared/tone";
import type { Member } from "@/features/members/schema";
import { formatDateShort } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { Project } from "../schema";
import type { ProjectGroup } from "../use-project-groups";

function ProjectCard({
  project,
  lead,
}: {
  project: Project;
  lead?: Member;
}) {
  return (
    <Link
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
          <div className="truncate text-sm font-medium">{project.name}</div>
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
          <PersonAvatar
            name={lead?.name ?? "未分配"}
            src={lead?.avatar}
            className="size-5"
          />
          <span className="truncate text-muted-foreground">
            {lead?.name ?? "未分配"}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-3 text-muted-foreground tabular-nums">
          <span>{formatDateShort(project.targetDate)}</span>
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
}

export function ProjectsGrid({
  groups,
  memberMap,
}: {
  groups: ProjectGroup[];
  memberMap: Map<string, Member>;
}) {
  if (groups.length === 0) {
    return (
      <div className="rounded-2xl border bg-card">
        <div className="flex flex-col items-center justify-center gap-1 px-4 py-14 text-center">
          <p className="text-sm font-medium">没有符合条件的项目</p>
          <p className="text-xs text-muted-foreground">
            试试调整搜索关键词或筛选条件
          </p>
        </div>
      </div>
    );
  }

  return (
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
            {group.projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                lead={memberMap.get(project.leadId)}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
