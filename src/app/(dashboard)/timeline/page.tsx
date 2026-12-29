import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export const metadata: Metadata = {
  title: "时间线",
};

export default function Page() {
  return <PlaceholderPage title="时间线" description="按周查看项目排期与里程碑。" />;
}
