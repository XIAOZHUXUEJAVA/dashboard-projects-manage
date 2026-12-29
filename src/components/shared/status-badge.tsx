import { cn } from "@/lib/utils";
import type { ProjectHealth, ProjectPriority, ProjectStatus } from "@/features/projects/schema";

const healthMeta: Record<
  ProjectHealth,
  { label: string; dot: string; className: string }
> = {
  on_track: {
    label: "正常",
    dot: "bg-green",
    className: "bg-tone-green text-tone-green-foreground",
  },
  at_risk: {
    label: "有风险",
    dot: "bg-amber",
    className: "bg-tone-amber text-tone-amber-foreground",
  },
  off_track: {
    label: "偏离",
    dot: "bg-red",
    className: "bg-tone-red text-tone-red-foreground",
  },
};

export function HealthBadge({
  health,
  className,
}: {
  health: ProjectHealth;
  className?: string;
}) {
  const meta = healthMeta[health];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-xs font-medium",
        meta.className,
        className
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}

export const priorityMeta: Record<
  ProjectPriority,
  { label: string; className: string }
> = {
  low: { label: "低", className: "text-subtle-foreground" },
  medium: { label: "中", className: "text-blue" },
  high: { label: "高", className: "text-amber" },
  urgent: { label: "紧急", className: "text-red" },
};

export const statusMeta: Record<
  ProjectStatus,
  { label: string; className: string }
> = {
  planned: { label: "计划中", className: "bg-tone-gray text-tone-gray-foreground" },
  active: { label: "进行中", className: "bg-tone-blue text-tone-blue-foreground" },
  paused: { label: "已暂停", className: "bg-tone-amber text-tone-amber-foreground" },
  completed: { label: "已完成", className: "bg-tone-green text-tone-green-foreground" },
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const meta = statusMeta[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-lg px-1.5 py-0.5 text-xs font-medium",
        meta.className
      )}
    >
      {meta.label}
    </span>
  );
}
