import type { Metadata } from "next";
import { DashboardView } from "@/features/dashboard/components/dashboard-view";

export const metadata: Metadata = {
  title: "概览",
};

export default function HomePage() {
  return <DashboardView />;
}
