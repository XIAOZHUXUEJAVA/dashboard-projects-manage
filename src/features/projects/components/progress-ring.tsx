"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function ProgressRing({
  value,
  animate,
}: {
  value: number;
  animate: boolean;
}) {
  const radius = 6;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const [shown, setShown] = useState(!animate);

  useEffect(() => {
    if (!animate) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setShown(true));
    });
    return () => cancelAnimationFrame(frame);
  }, [animate]);

  return (
    <svg viewBox="0 0 16 16" className="size-4 -rotate-90" aria-hidden="true">
      <circle
        cx="8"
        cy="8"
        r={radius}
        fill="none"
        stroke="var(--track)"
        strokeWidth="2"
      />
      <circle
        cx="8"
        cy="8"
        r={radius}
        fill="none"
        stroke="var(--violet)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={circumference}
        className={cn(
          "transition-[stroke-dashoffset] duration-[650ms] ease-[var(--ease-out-soft)] motion-reduce:transition-none",
          !animate && "transition-none"
        )}
        style={{
          strokeDashoffset: shown
            ? circumference * (1 - clamped / 100)
            : circumference,
        }}
      />
    </svg>
  );
}
