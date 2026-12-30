"use client";

import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { SegmentTabs } from "@/components/shared/segment-tabs";
import { Button } from "@/components/ui/button";
import type { CalendarViewMode } from "../constants";

const viewItems: { value: CalendarViewMode; label: string }[] = [
  { value: "month", label: "月" },
  { value: "week", label: "周" },
];

export function CalendarToolbar({
  view,
  title,
  onPrev,
  onNext,
  onToday,
  onViewChange,
}: {
  view: CalendarViewMode;
  title: string;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onViewChange: (view: CalendarViewMode) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2.5 md:px-4">
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          className="size-7 bg-muted/60 text-muted-foreground hover:text-foreground"
          aria-label={view === "month" ? "上个月" : "上一周"}
          onClick={onPrev}
        >
          <CaretLeft weight="bold" className="size-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          className="size-7 bg-muted/60 text-muted-foreground hover:text-foreground"
          aria-label={view === "month" ? "下个月" : "下一周"}
          onClick={onNext}
        >
          <CaretRight weight="bold" className="size-3.5" />
        </Button>
      </div>
      <h2 className="min-w-0 truncate text-base font-semibold tracking-tight">
        {title}
      </h2>
      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="h-7 px-2.5 text-xs"
          onClick={onToday}
        >
          今天
        </Button>
        <SegmentTabs
          value={view}
          onChange={onViewChange}
          items={viewItems}
        />
      </div>
    </div>
  );
}
