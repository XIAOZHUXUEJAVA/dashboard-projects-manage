"use client";

import { useEffect, useState } from "react";
import type { Timezone } from "../schema";

function formatOffset(offsetHours: number) {
  const sign = offsetHours >= 0 ? "+" : "−";
  const abs = Math.abs(offsetHours);
  const hours = Math.floor(abs);
  const minutes = Math.round((abs - hours) * 60);
  return minutes ? `UTC${sign}${hours}:${String(minutes).padStart(2, "0")}` : `UTC${sign}${hours}`;
}

function cityTime(offsetHours: number, now: Date) {
  const utc = now.getTime() + now.getTimezoneOffset() * 60_000;
  const city = new Date(utc + offsetHours * 3_600_000);
  return `${String(city.getHours()).padStart(2, "0")}:${String(
    city.getMinutes()
  ).padStart(2, "0")}`;
}

const markers = [
  { x: 70, y: 76, color: "var(--violet)" },
  { x: 207, y: 58, color: "var(--blue)" },
  { x: 293, y: 89, color: "var(--orange)" },
  { x: 343, y: 72, color: "var(--green)" },
];

export function TimeZones({
  timezones,
  memberCount,
  onlineCount,
}: {
  timezones: Timezone[];
  memberCount: number;
  onlineCount: number;
}) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card xl:col-span-4">
      <div className="p-card">
        <h2 className="text-base font-semibold tracking-tight">跨时区</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {memberCount} 人 · {onlineCount} 人在线 · {timezones.length} 个时区
        </p>
      </div>
      <div className="relative h-44 overflow-hidden border-y bg-muted md:h-52">
        <svg
          viewBox="0 0 400 190"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 size-full"
          aria-hidden="true"
        >
          <g fill="var(--muted-foreground)" opacity="0.2">
            <path d="M36 46 L96 30 L142 46 L134 76 L112 86 L102 112 L82 108 L74 86 L50 76 Z" />
            <path d="M112 108 L140 112 L148 144 L132 176 L116 170 L108 142 Z" />
            <path d="M188 48 L228 40 L242 58 L230 76 L204 78 L188 64 Z" />
            <path d="M196 82 L232 86 L246 112 L234 148 L212 156 L196 130 L188 106 Z" />
            <path d="M234 44 L324 36 L362 54 L354 88 L320 102 L280 92 L254 104 L238 82 Z" />
            <path d="M316 132 L352 130 L364 152 L344 168 L318 158 Z" />
          </g>
          <g stroke="var(--muted-foreground)" strokeOpacity="0.25" strokeDasharray="3 4" fill="none">
            <path d="M70 76 Q140 30 207 58" />
            <path d="M207 58 Q255 40 293 89" />
            <path d="M293 89 Q325 64 343 72" />
          </g>
          {markers.map((marker, index) => (
            <g key={index}>
              <circle
                cx={marker.x}
                cy={marker.y}
                r={8}
                fill={marker.color}
                opacity="0.18"
              />
              <circle
                cx={marker.x}
                cy={marker.y}
                r={3.5}
                fill={marker.color}
                stroke="var(--card)"
                strokeWidth="1.5"
              />
            </g>
          ))}
        </svg>
      </div>

      <div className="grid grid-cols-2 divide-x divide-y sm:grid-cols-4 sm:divide-y-0">
        {timezones.map((zone) => (
          <div key={zone.city} className="px-3 py-2.5">
            <div className="text-sm font-semibold tracking-tight tabular-nums">
              {now ? cityTime(zone.offsetHours, now) : "--:--"}
            </div>
            <div className="truncate text-[11px] text-muted-foreground">
              {zone.city}
            </div>
            <div className="text-[10px] text-subtle-foreground">
              {formatOffset(zone.offsetHours)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
