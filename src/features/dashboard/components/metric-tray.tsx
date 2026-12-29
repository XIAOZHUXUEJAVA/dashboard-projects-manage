import {
  CheckCircle,
  FolderOpen,
  ListChecks,
  Pulse,
  type Icon,
} from "@phosphor-icons/react";
import type { Metric } from "../schema";

const toneMeta: Record<Metric["tone"], { iconClass: string; icon: Icon }> = {
  dark: { iconClass: "bg-foreground text-background", icon: FolderOpen },
  blue: { iconClass: "bg-blue text-white", icon: ListChecks },
  amber: { iconClass: "bg-amber text-white", icon: Pulse },
  violet: { iconClass: "bg-violet text-white", icon: CheckCircle },
};

export function MetricTray({ metrics }: { metrics: Metric[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
      {metrics.map((metric) => {
        const tone = toneMeta[metric.tone];
        const Icon = tone.icon;
        const positive = !metric.delta.startsWith("-");
        return (
          <div
            key={metric.key}
            className="flex items-start gap-3 rounded-2xl border bg-card p-3 md:p-4"
          >
            <span
              className={`flex size-8 shrink-0 items-center justify-center rounded-[10px] ${tone.iconClass}`}
            >
              <Icon weight="fill" className="size-4" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-xs text-muted-foreground">
                {metric.label}
              </div>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span className="text-xl font-semibold tracking-tight tabular-nums">
                  {metric.value.toLocaleString()}
                </span>
                <span
                  className={`text-xs font-medium ${
                    positive ? "text-success" : "text-destructive"
                  }`}
                >
                  {metric.delta}
                </span>
              </div>
              <div className="mt-0.5 truncate text-[11px] text-subtle-foreground">
                {metric.hint} · {metric.deltaLabel}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
