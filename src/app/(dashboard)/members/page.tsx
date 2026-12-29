import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export const metadata: Metadata = {
  title: "成员",
};

export default function Page() {
  return <PlaceholderPage title="成员" description="查看团队成员、时区与在线状态。" />;
}
