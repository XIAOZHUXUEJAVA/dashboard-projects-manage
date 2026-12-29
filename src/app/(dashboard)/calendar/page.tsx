import type { Metadata } from "next";
import { CalendarView } from "@/features/calendar/components/calendar-view";

export const metadata: Metadata = {
  title: "日历",
};

export default function CalendarPage() {
  return <CalendarView />;
}
