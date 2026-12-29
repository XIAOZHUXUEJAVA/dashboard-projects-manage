import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export const metadata: Metadata = {
  title: "问题",
};

export default function Page() {
  return <PlaceholderPage title="问题" description="跟踪任务、缺陷与需求的完整列表。" />;
}
