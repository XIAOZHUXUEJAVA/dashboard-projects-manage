import type { PastelTone } from "@/features/members/schema";

export type CalendarViewMode = "month" | "week";

export const WEEKDAYS_SHORT = ["一", "二", "三", "四", "五", "六", "日"];
export const WEEKDAYS_FULL = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];

export const chipToneClass: Record<PastelTone, string> = {
  lavender: "bg-lavender",
  sky: "bg-sky",
  peach: "bg-peach",
  mint: "bg-mint",
  rose: "bg-rose",
};

export const toneDotColor: Record<PastelTone, string> = {
  lavender: "var(--violet)",
  sky: "var(--blue)",
  peach: "var(--orange)",
  mint: "var(--green)",
  rose: "var(--red)",
};
