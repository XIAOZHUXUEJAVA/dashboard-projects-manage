"use client";

import { useState } from "react";
import Link from "next/link";
import { SectionCard } from "@/components/shared/section-card";
import { SegmentTabs } from "@/components/shared/segment-tabs";
import { AvatarStack } from "@/components/shared/person-avatar";
import { pastelToneClass } from "@/components/shared/tone";
import { useMembersQuery } from "@/features/members/queries";
import type { Timeline } from "../schema";

type View = "today" | "week";

const ticks = ["9:00", "11:00", "13:00", "15:00", "17:00"];

export function TeamTimeline({ timeline }: { timeline: Timeline }) {
  const [view, setView] = useState<View>("today");
  const { data: membersData } = useMembersQuery();
  const memberMap = new Map((membersData?.items ?? []).map((m) => [m.id, m]));
  const rows = timeline[view];

  return (
    <SectionCard
      className="min-w-0 xl:col-span-8"
      title="团队时间线"
      description="今天 · 12月29日"
      action={
        <SegmentTabs
          value={view}
          onChange={setView}
          items={[
            { value: "today", label: "今天" },
            { value: "week", label: "本周" },
          ]}
        />
      }
    >
      <div className="-mx-1 overflow-x-auto scrollbar-thin">
        <div className="relative min-w-[720px] px-1 pt-1 pb-1">
          <div
            className="pointer-events-none absolute top-1 bottom-5 z-0 w-px bg-foreground/15"
            style={{ left: "calc(7rem + (100% - 7rem) * 0.45)" }}
          >
            <span className="absolute -top-1 left-1/2 size-1.5 -translate-x-1/2 rotate-45 bg-foreground/40" />
          </div>

          <div className="relative z-10 space-y-0.5">
            {rows.map((row) => (
              <div key={row.id} className="flex h-11 items-center">
                <span className="w-28 shrink-0 truncate pr-3 text-sm font-medium">
                  {row.group}
                </span>
                <div className="relative h-full flex-1">
                  <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
                  {row.items.map((item) => {
                    const itemMembers = item.memberIds
                      .map((id) => memberMap.get(id))
                      .filter((m): m is NonNullable<typeof m> => Boolean(m));
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        className={`absolute top-1/2 flex h-8 -translate-y-1/2 items-center gap-2 overflow-hidden rounded-full pr-3 pl-1 text-xs transition duration-200 ease-[var(--ease-out-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 hover:brightness-[0.97] active:scale-[0.985] motion-reduce:transition-none motion-reduce:active:scale-100 ${pastelToneClass[item.tone]}`}
                        style={{
                          left: `${item.left}%`,
                          width: `${item.width}%`,
                        }}
                      >
                        <AvatarStack members={itemMembers} max={2} size="size-[22px]" />
                        <span className="min-w-0 flex-1 truncate font-medium">
                          {item.title}
                        </span>
                        <span className="shrink-0 font-semibold tabular-nums">
                          {item.progress}%
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex pt-2">
            <span className="w-28 shrink-0" />
            <div className="flex flex-1 justify-between text-[11px] text-subtle-foreground tabular-nums">
              {ticks.map((tick) => (
                <span key={tick}>{tick}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
