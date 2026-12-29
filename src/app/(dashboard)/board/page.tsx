import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export const metadata: Metadata = {
  title: "看板",
};

export default function Page() {
  return <PlaceholderPage title="看板" description="按状态查看工作流并进行拖拽排期。" />;
}
