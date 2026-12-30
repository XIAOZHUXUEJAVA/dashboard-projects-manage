"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowSquareOut,
  Check,
  DotsThree,
  Flag,
  LinkSimple,
} from "@phosphor-icons/react";
import { PersonAvatar } from "@/components/shared/person-avatar";
import {
  HealthBadge,
  priorityMeta,
  statusMeta,
} from "@/components/shared/status-badge";
import { pastelToneClass } from "@/components/shared/tone";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Member } from "@/features/members/schema";
import { daysBetween, formatDateLong, parseDateKey } from "@/lib/date";
import { ROW_ACTION_TRIGGER, TABLE_ROW } from "@/lib/styles";
import { cn } from "@/lib/utils";
import { PROJECT_ROW_GRID, statusOrder } from "../constants";
import type { Project, ProjectStatus } from "../schema";
import { ProgressRing } from "./progress-ring";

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

export function ProjectListRow({
  project,
  lead,
  today,
  chartAnimate,
  statusPending,
  onCopyLink,
  onChangeStatus,
}: {
  project: Project;
  lead?: Member;
  today: Date;
  chartAnimate: boolean;
  statusPending: boolean;
  onCopyLink: (project: Project) => void;
  onChangeStatus: (project: Project, status: ProjectStatus) => void;
}) {
  const router = useRouter();
  const remaining = targetMeta(project, today);

  return (
    <div
      role="row"
      onClick={() => router.push(`/projects/${project.slug}`)}
      className={cn(
        PROJECT_ROW_GRID,
        TABLE_ROW,
        "cursor-pointer active:scale-[0.997] motion-reduce:active:scale-100"
      )}
    >
      <div role="cell" className="min-w-0 py-2 pr-3 pl-4">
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
                onClick={(event) => event.stopPropagation()}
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
      <div role="cell" className="min-w-0 px-3">
        <HealthBadge health={project.health} />
      </div>
      <div role="cell" className="min-w-0 px-3">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Flag
            weight="fill"
            className={cn("size-3.5", priorityMeta[project.priority].className)}
          />
          <span className="truncate">{priorityMeta[project.priority].label}</span>
        </span>
      </div>
      <div role="cell" className="min-w-0 px-3">
        <div className="flex items-center gap-2">
          <PersonAvatar
            name={lead?.name ?? "未分配"}
            src={lead?.avatar}
            className="size-[22px]"
          />
          <span className="truncate">{lead?.name ?? "未分配"}</span>
        </div>
      </div>
      <div
        role="cell"
        className="min-w-0 px-3 text-xs whitespace-nowrap tabular-nums"
      >
        <div>{formatDateLong(project.targetDate)}</div>
        <div className={cn("text-[11px]", remaining.className)}>
          {remaining.label}
        </div>
      </div>
      <div role="cell" className="min-w-0 px-3 text-xs tabular-nums">
        {project.issuesDone}
        <span className="text-muted-foreground">/{project.issuesTotal}</span>
      </div>
      <div role="cell" className="min-w-0 px-3">
        <span className="inline-flex items-center gap-1.5 align-middle">
          <ProgressRing value={project.progress} animate={chartAnimate} />
          <span className="w-8 text-xs text-muted-foreground tabular-nums">
            {project.progress}%
          </span>
        </span>
      </div>
      <div
        role="cell"
        className="pr-3 text-right"
        onClick={(event) => event.stopPropagation()}
      >
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`${project.name} 的操作`}
            className={ROW_ACTION_TRIGGER}
          >
            <DotsThree weight="bold" className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44 p-1">
            <DropdownMenuItem
              render={<Link href={`/projects/${project.slug}`} />}
              className="h-8 px-2.5 text-xs"
            >
              <ArrowSquareOut />
              查看项目
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onCopyLink(project)}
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
                  disabled={project.status === status || statusPending}
                  onClick={() => onChangeStatus(project, status)}
                  className="h-8 gap-2 px-2.5 text-xs"
                >
                  <span className="flex-1">{statusMeta[status].label}</span>
                  {project.status === status ? (
                    <Check weight="bold" className="size-3.5" />
                  ) : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
