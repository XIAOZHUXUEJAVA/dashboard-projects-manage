"use client";

import {
  CaretDown,
  CaretUpDown,
  Check,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import { SegmentTabs } from "@/components/shared/segment-tabs";
import { statusMeta } from "@/components/shared/status-badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  groupOptions,
  statusFilters,
  type GroupBy,
  type StatusFilter,
  type ViewMode,
} from "../constants";

const filterTriggerClass =
  "flex h-8 items-center gap-1.5 rounded-2xl border bg-card px-3 text-sm whitespace-nowrap outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring/30 data-popup-open:ring-2 data-popup-open:ring-ring/30";

const viewItems: { value: ViewMode; label: string }[] = [
  { value: "list", label: "列表" },
  { value: "grid", label: "网格" },
];

export function ProjectsToolbar({
  query,
  onQueryChange,
  statusFilter,
  onStatusFilterChange,
  groupBy,
  onGroupByChange,
  view,
  onViewChange,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (value: StatusFilter) => void;
  groupBy: GroupBy;
  onGroupByChange: (value: GroupBy) => void;
  view: ViewMode;
  onViewChange: (value: ViewMode) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        <label className="flex h-8 w-full items-center gap-2 rounded-2xl border bg-card px-2.5 sm:w-56">
          <MagnifyingGlass className="size-3.5 shrink-0 text-subtle-foreground" />
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="搜索项目…"
            aria-label="搜索项目"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-subtle-foreground"
          />
        </label>

        <DropdownMenu>
          <DropdownMenuTrigger className={filterTriggerClass} aria-label="按状态筛选">
            {statusFilter === "all" ? (
              <span className="text-xs text-muted-foreground">状态</span>
            ) : (
              <span className="text-xs">{statusMeta[statusFilter].label}</span>
            )}
            <CaretUpDown className="size-3.5 text-subtle-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-40 p-1">
            {statusFilters.map((option) => (
              <DropdownMenuItem
                key={option.value}
                onClick={() => onStatusFilterChange(option.value)}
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
          <DropdownMenuTrigger className={filterTriggerClass} aria-label="选择分组方式">
            <span className="text-xs text-muted-foreground">分组</span>
            <span className="text-xs">
              {groupOptions.find((option) => option.value === groupBy)?.label ??
                "状态"}
            </span>
            <CaretDown weight="bold" className="size-3.5 text-subtle-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-40 p-1">
            {groupOptions.map((option) => (
              <DropdownMenuItem
                key={option.value}
                onClick={() => onGroupByChange(option.value)}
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
        onChange={onViewChange}
        items={viewItems}
      />
    </div>
  );
}
