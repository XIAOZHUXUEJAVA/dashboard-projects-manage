"use client";

import { useState } from "react";
import { useReducedMotion } from "motion/react";
import { CaretDown } from "@phosphor-icons/react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { SectionCard } from "@/components/shared/section-card";
import type { Hours } from "../schema";

const chartConfig = {
  actual: { label: "实际", color: "var(--violet)" },
  planned: { label: "计划", color: "var(--chart-2)" },
} satisfies ChartConfig;

const teams = ["全部团队", "产品设计", "工程研发", "增长与内容"];

export function HoursChart({ hours }: { hours: Hours }) {
  const reduceMotion = useReducedMotion();
  const [team, setTeam] = useState(teams[0]);

  return (
    <SectionCard
      className="min-w-0 lg:col-span-7 xl:col-span-8"
      title="工时记录与计划"
      description="近 12 周"
      action={
        <div className="relative">
          <select
            aria-label="选择团队"
            value={team}
            onChange={(event) => setTeam(event.target.value)}
            className="h-7 w-32 appearance-none rounded-2xl border bg-card pr-7 pl-2.5 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
          >
            {teams.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <CaretDown className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-subtle-foreground" />
        </div>
      }
    >
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[11px] text-muted-foreground">已记录</span>
          <span className="text-lg font-semibold tracking-tight tabular-nums">
            {hours.totalLogged.toLocaleString()}h
          </span>
          <span className="text-xs font-medium text-success">
            +{hours.deltaPercent.toFixed(1)}%
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-[11px] text-muted-foreground">计划至今</span>
          <span className="text-lg font-semibold tracking-tight tabular-nums">
            {hours.totalPlanned.toLocaleString()}h
          </span>
        </div>
      </div>

      <ChartContainer config={chartConfig} className="mt-2 h-56 w-full md:h-60">
        <AreaChart
          data={hours.points}
          margin={{ left: 0, right: 8, top: 8, bottom: 0 }}
        >
          <defs>
            <linearGradient id="fillHoursActual" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor="var(--color-actual)"
                stopOpacity={0.22}
              />
              <stop
                offset="95%"
                stopColor="var(--color-actual)"
                stopOpacity={0.02}
              />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            stroke="var(--border)"
            strokeDasharray="4 4"
          />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            fontSize={11}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={34}
            fontSize={11}
            tickCount={4}
          />
          <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
          <Area
            type="monotone"
            dataKey="planned"
            stroke="var(--color-planned)"
            strokeWidth={2}
            strokeDasharray="4 4"
            fill="none"
            isAnimationActive={!reduceMotion}
            animationBegin={0}
            animationDuration={650}
            animationEasing="ease-out"
          />
          <Area
            type="monotone"
            dataKey="actual"
            stroke="var(--color-actual)"
            strokeWidth={2}
            fill="url(#fillHoursActual)"
            isAnimationActive={!reduceMotion}
            animationBegin={0}
            animationDuration={650}
            animationEasing="ease-out"
          />
        </AreaChart>
      </ChartContainer>

      <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded-full bg-violet" />
          实际
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0 border-t-2 border-dashed border-[var(--chart-2)] w-4" />
          计划
        </span>
      </div>
    </SectionCard>
  );
}
