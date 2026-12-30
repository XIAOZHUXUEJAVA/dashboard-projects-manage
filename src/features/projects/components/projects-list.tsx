"use client";

import { CaretRight } from "@phosphor-icons/react";
import type { Member } from "@/features/members/schema";
import { TABLE_CARD, TABLE_HEADER_ROW } from "@/lib/styles";
import { cn } from "@/lib/utils";
import { PROJECT_ROW_GRID } from "../constants";
import type { Project, ProjectStatus } from "../schema";
import type { ProjectGroup } from "../use-project-groups";
import { ProjectListRow } from "./project-list-row";

export function ProjectsList({
  groups,
  memberMap,
  today,
  chartAnimate,
  statusPending,
  isCollapsed,
  onToggleGroup,
  onCopyLink,
  onChangeStatus,
}: {
  groups: ProjectGroup[];
  memberMap: Map<string, Member>;
  today: Date;
  chartAnimate: boolean;
  statusPending: boolean;
  isCollapsed: (key: string) => boolean;
  onToggleGroup: (key: string) => void;
  onCopyLink: (project: Project) => void;
  onChangeStatus: (project: Project, status: ProjectStatus) => void;
}) {
  if (groups.length === 0) {
    return (
      <div className={TABLE_CARD}>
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
    <div className={TABLE_CARD}>
      <div role="table" aria-label="项目列表" className="min-w-[880px] text-sm">
        <div role="rowgroup">
          <div
            role="row"
            className={cn(
              PROJECT_ROW_GRID,
              TABLE_HEADER_ROW
            )}
          >
            <div role="columnheader" className="py-2.5 pr-3 pl-4 font-medium">
              名称
            </div>
            <div role="columnheader" className="px-3 font-medium">
              健康度
            </div>
            <div role="columnheader" className="px-3 font-medium">
              优先级
            </div>
            <div role="columnheader" className="px-3 font-medium">
              负责人
            </div>
            <div role="columnheader" className="px-3 font-medium">
              目标日期
            </div>
            <div role="columnheader" className="px-3 font-medium">
              问题
            </div>
            <div role="columnheader" className="px-3 font-medium">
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
                    onClick={() => onToggleGroup(group.key)}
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
                    {group.projects.map((project) => (
                      <ProjectListRow
                        key={project.id}
                        project={project}
                        lead={memberMap.get(project.leadId)}
                        today={today}
                        chartAnimate={chartAnimate}
                        statusPending={statusPending}
                        onCopyLink={onCopyLink}
                        onChangeStatus={onChangeStatus}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
