import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export const metadata: Metadata = {
  title: "收件箱",
};

export default function Page() {
  return <PlaceholderPage title="收件箱" description="集中处理提及、分配与待确认事项。" />;
}
