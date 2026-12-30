import { statusMeta } from "@/components/shared/status-badge";
import type { ProjectHealth, ProjectStatus } from "./schema";

export type GroupBy = "status" | "lead" | "health";
export type StatusFilter = ProjectStatus | "all";
export type ViewMode = "list" | "grid";

export const PROJECT_ROW_GRID =
  "grid grid-cols-[minmax(220px,1.6fr)_84px_84px_128px_128px_60px_104px_48px] items-center";

export const statusOrder: ProjectStatus[] = [
  "planned",
  "active",
  "paused",
  "completed",
];

export const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "全部状态" },
  ...statusOrder.map((status) => ({
    value: status as StatusFilter,
    label: statusMeta[status].label,
  })),
];

export const healthLabels: Record<ProjectHealth, string> = {
  on_track: "正常",
  at_risk: "有风险",
  off_track: "偏离",
};

export const healthOrder: ProjectHealth[] = ["on_track", "at_risk", "off_track"];

export const groupOptions: { value: GroupBy; label: string }[] = [
  { value: "status", label: "状态" },
  { value: "lead", label: "负责人" },
  { value: "health", label: "健康度" },
];

export const statusFilterValues: StatusFilter[] = statusFilters.map(
  (option) => option.value
);

export const groupByValues: GroupBy[] = groupOptions.map(
  (option) => option.value
);

export const viewModeValues: ViewMode[] = ["list", "grid"];
