"use client";

import { cn } from "@/lib/utils";

export function SegmentTabs<T extends string>({
  items,
  value,
  onChange,
  className,
  size = "sm",
}: {
  items: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  size?: "sm" | "xs";
}) {
  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center rounded-xl bg-muted p-0.5",
        className
      )}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            onClick={() => onChange(item.value)}
            className={cn(
              "rounded-lg font-medium transition-colors",
              size === "sm" ? "h-7 px-2.5 text-xs" : "h-6 px-2 text-[11px]",
              active
                ? "bg-card text-foreground shadow-tile"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
