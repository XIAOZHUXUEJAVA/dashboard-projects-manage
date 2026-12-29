import { Fragment } from "react";
import { SectionCard } from "@/components/shared/section-card";
import type { Focus } from "../schema";

function cellColor(value: number) {
  if (value >= 10) return "var(--violet)";
  if (value >= 7) {
    return "color-mix(in srgb, var(--violet) 45%, var(--lavender))";
  }
  return "var(--lavender)";
}

export function FocusBlocks({ focus }: { focus: Focus }) {
  return (
    <SectionCard
      title="专注时段"
      description="按小时统计的深度工作"
      action={
        <div className="flex items-center gap-2.5 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-sm bg-lavender" />
            &lt;7
          </span>
          <span className="flex items-center gap-1">
            <span
              className="size-2 rounded-sm"
              style={{
                background:
                  "color-mix(in srgb, var(--violet) 45%, var(--lavender))",
              }}
            />
            7–9
          </span>
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-sm bg-violet" />
            10+
          </span>
        </div>
      }
    >
      <div className="mt-1 grid grid-cols-[auto_repeat(5,minmax(0,1fr))] gap-1.5">
        {focus.times.map((time, row) => (
          <Fragment key={time}>
            <span className="self-center pr-1 text-right text-[11px] text-subtle-foreground tabular-nums">
              {time}
            </span>
            {focus.cells[row]?.map((value, col) => (
              <div
                key={col}
                title={`${focus.days[col]} ${time} · ${value} 小时`}
                className="aspect-[5/4] max-h-11 w-full rounded-lg transition-transform hover:scale-[1.03]"
                style={{ background: cellColor(value) }}
              />
            ))}
          </Fragment>
        ))}
        <span />
        {focus.days.map((day) => (
          <span
            key={day}
            className="text-center text-[11px] text-subtle-foreground"
          >
            {day.slice(1)}
          </span>
        ))}
      </div>
    </SectionCard>
  );
}
