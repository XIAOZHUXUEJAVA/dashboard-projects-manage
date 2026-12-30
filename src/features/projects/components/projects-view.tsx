"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingSwap } from "@/components/shared/loading-swap";
import { PageHeader } from "@/components/shared/page-header";
import { statusMeta } from "@/components/shared/status-badge";
import { useMembersQuery } from "@/features/members/queries";
import { NewProjectDialog } from "@/features/projects/components/new-project-dialog";
import {
  useProjectsQuery,
  useUpdateProjectMutation,
} from "@/features/projects/queries";
import type { Project, ProjectStatus } from "@/features/projects/schema";
import { getErrorMessage } from "@/lib/errors";
import { EASE_IN_SOFT, EASE_OUT_SOFT } from "@/lib/motion";
import { PAGE_SHELL } from "@/lib/styles";
import { useToday } from "@/lib/use-today";
import { useUrlSearch, useUrlState } from "@/lib/use-url-state";
import {
  groupByValues,
  statusFilterValues,
  viewModeValues,
  type GroupBy,
  type StatusFilter,
  type ViewMode,
} from "../constants";
import { useProjectGroups } from "../use-project-groups";
import { ProjectsGrid } from "./projects-grid";
import { ProjectsList } from "./projects-list";
import { ProjectsSkeleton } from "./projects-skeleton";
import { ProjectsToolbar } from "./projects-toolbar";

export function ProjectsView() {
  const reduceMotion = useReducedMotion();
  const { data, isPending, isError, refetch } = useProjectsQuery();
  const { data: membersData } = useMembersQuery();
  const updateProject = useUpdateProjectMutation();
  const today = useToday();

  const [search, setSearch, query] = useUrlSearch("q");
  const [statusFilter, setStatusFilter] = useUrlState<StatusFilter>(
    "status",
    "all",
    statusFilterValues
  );
  const [groupBy, setGroupBy] = useUrlState<GroupBy>(
    "group",
    "status",
    groupByValues
  );
  const [view, setView] = useUrlState<ViewMode>("view", "list", viewModeValues);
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
  const { filtered, groups } = useProjectGroups({
    projects: allProjects,
    query,
    statusFilter,
    groupBy,
    memberMap,
  });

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
      toast.error(getErrorMessage(error, "更新失败，请稍后重试"));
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
        <div className={PAGE_SHELL}>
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
            <ProjectsToolbar
              query={search}
              onQueryChange={setSearch}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              groupBy={groupBy}
              onGroupByChange={setGroupBy}
              view={view}
              onViewChange={setView}
            />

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
                  <ProjectsList
                    groups={groups}
                    memberMap={memberMap}
                    today={today}
                    chartAnimate={chartAnimate}
                    statusPending={updateProject.isPending}
                    isCollapsed={isCollapsed}
                    onToggleGroup={toggleGroup}
                    onCopyLink={(project) => void copyLink(project)}
                    onChangeStatus={(project, status) =>
                      void changeStatus(project, status)
                    }
                  />
                ) : (
                  <ProjectsGrid groups={groups} memberMap={memberMap} />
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
