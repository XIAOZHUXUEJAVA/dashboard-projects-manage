"use client";

import { motion, useReducedMotion } from "motion/react";
import { SectionCard } from "@/components/shared/section-card";
import type { Sprint } from "../schema";

const EASE_OUT_SOFT = [0.22, 1, 0.36, 1] as const;

function polar(cx: number, cy: number, r: number, fraction: number) {
  const angle = Math.PI * fraction;
  return {
    x: cx - r * Math.cos(angle),
    y: cy - r * Math.sin(angle),
  };
}

function arcPath(cx: number, cy: number, r: number, from: number, to: number) {
  const start = polar(cx, cy, r, from);
  const end = polar(cx, cy, r, to);
  return `M ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${end.x} ${end.y}`;
}

export function SprintGauge({ sprint }: { sprint: Sprint }) {
  const reduceMotion = useReducedMotion();
  const cx = 110;
  const cy = 112;
  const r = 86;
  const gap = 0.018;
  const total = sprint.total || 1;
  const doneEnd = sprint.done / total;
  const progressEnd = doneEnd + sprint.inProgress / total;

  const segments = [
    {
      key: "done",
      color: "var(--violet)",
      from: 0,
      to: Math.max(0.01, doneEnd - gap),
    },
    {
      key: "progress",
      color: "var(--chart-2)",
      from: doneEnd + gap,
      to: Math.max(doneEnd + 0.02, progressEnd - gap),
    },
    {
      key: "waiting",
      color: "var(--orange)",
      from: progressEnd + gap,
      to: 1,
    },
  ];

  return (
    <SectionCard
      className="xl:col-span-4"
      title="Sprint 进度"
      description={`${sprint.name} · 还剩 ${sprint.daysLeft} 天`}
    >
      <div className="flex flex-1 flex-col justify-center">
        <div className="relative mx-auto w-full max-w-[240px]">
          <svg viewBox="0 0 220 122" className="h-auto w-full">
            {segments.map((segment, index) => (
              <motion.path
                key={segment.key}
                d={arcPath(cx, cy, r, segment.from, segment.to)}
                fill="none"
                stroke={segment.color}
                strokeWidth={14}
                strokeLinecap="round"
                initial={
                  reduceMotion ? false : { pathLength: 0, opacity: 0 }
                }
                animate={{ pathLength: 1, opacity: 1 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : {
                        pathLength: {
                          type: "tween",
                          duration: 0.55,
                          delay: index * 0.07,
                          ease: EASE_OUT_SOFT,
                        },
                        opacity: {
                          duration: 0.12,
                          delay: index * 0.07,
                        },
                      }
                }
              />
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-1 flex flex-col items-center">
            <span className="text-3xl font-semibold tracking-tight tabular-nums">
              {sprint.percent}%
            </span>
            <span className="text-[11px] text-muted-foreground">
              点数已完成
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 border-t pt-3">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="size-1.5 rounded-full" style={{ background: "var(--violet)" }} />
            已完成
          </div>
          <div className="mt-0.5 text-sm font-semibold tabular-nums">
            {sprint.done}
            <span className="ml-0.5 text-[11px] font-normal text-muted-foreground">
              点
            </span>
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="size-1.5 rounded-full" style={{ background: "var(--chart-2)" }} />
            进行中
          </div>
          <div className="mt-0.5 text-sm font-semibold tabular-nums">
            {sprint.inProgress}
            <span className="ml-0.5 text-[11px] font-normal text-muted-foreground">
              点
            </span>
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="size-1.5 rounded-full" style={{ background: "var(--orange)" }} />
            等待中
          </div>
          <div className="mt-0.5 text-sm font-semibold tabular-nums">
            {sprint.waiting}
            <span className="ml-0.5 text-[11px] font-normal text-muted-foreground">
              点
            </span>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
