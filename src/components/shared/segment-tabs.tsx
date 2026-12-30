"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const EASE_OUT_SOFT = [0.22, 1, 0.36, 1] as const;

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
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    instant: boolean;
  } | null>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = (instant: boolean) => {
      const active = container.querySelector<HTMLElement>(
        '[data-segment-tab][data-active="true"]'
      );
      if (!active) {
        setIndicator(null);
        return;
      }
      const containerRect = container.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();
      const next = {
        left: activeRect.left - containerRect.left,
        top: activeRect.top - containerRect.top,
        width: activeRect.width,
        height: activeRect.height,
      };
      setIndicator((prev) => {
        if (
          prev &&
          prev.left === next.left &&
          prev.top === next.top &&
          prev.width === next.width &&
          prev.height === next.height
        ) {
          return prev;
        }
        return { ...next, instant };
      });
    };

    measure(false);
    const observer = new ResizeObserver(() => measure(true));
    observer.observe(container);
    container
      .querySelectorAll<HTMLElement>("[data-segment-tab]")
      .forEach((button) => observer.observe(button));
    return () => observer.disconnect();
  }, [value, items.length]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative isolate inline-flex shrink-0 items-center rounded-xl bg-muted p-0.5",
        className
      )}
    >
      {indicator ? (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 -z-10 rounded-[10px] bg-card shadow-tile"
          initial={false}
          animate={{
            x: indicator.left,
            y: indicator.top,
            width: indicator.width,
            height: indicator.height,
          }}
          transition={
            indicator.instant || reduceMotion
              ? { duration: 0 }
              : { type: "tween", duration: 0.28, ease: EASE_OUT_SOFT }
          }
        />
      ) : null}
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            data-segment-tab=""
            data-active={active ? "true" : undefined}
            onClick={() => onChange(item.value)}
            className={cn(
              "relative z-10 rounded-[10px] font-medium transition-colors duration-200 data-active:delay-100",
              size === "sm" ? "h-7 px-2.5 text-xs" : "h-6 px-2 text-[11px]",
              active
                ? "text-foreground"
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
