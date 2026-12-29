import type { Metadata } from "next";
import { ProjectDetailView } from "@/features/projects/components/project-detail-view";

export const metadata: Metadata = {
  title: "项目详情",
};

export const instant = false;

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProjectDetailView slug={slug} />;
}
