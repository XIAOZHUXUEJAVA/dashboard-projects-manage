import { useMemo } from "react";
import { statusMeta } from "@/components/shared/status-badge";
import type { Member } from "@/features/members/schema";
import {
  healthLabels,
  healthOrder,
  statusOrder,
  type GroupBy,
  type StatusFilter,
} from "./constants";
import type { Project } from "./schema";

export type ProjectGroup = {
  key: string;
  label: string;
  projects: Project[];
};

export function useProjectGroups({
  projects,
  query,
  statusFilter,
  groupBy,
  memberMap,
}: {
  projects: Project[];
  query: string;
  statusFilter: StatusFilter;
  groupBy: GroupBy;
  memberMap: Map<string, Member>;
}) {
  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesStatus =
        statusFilter === "all" || project.status === statusFilter;
      const matchesQuery =
        !keyword ||
        project.name.toLowerCase().includes(keyword) ||
        project.code.toLowerCase().includes(keyword) ||
        project.description.toLowerCase().includes(keyword);
      return matchesStatus && matchesQuery;
    });
  }, [projects, statusFilter, query]);

  const groups = useMemo<ProjectGroup[]>(() => {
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

  return { filtered, groups };
}
