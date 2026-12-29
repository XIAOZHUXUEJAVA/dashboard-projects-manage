import type { Metadata } from "next";
import { ProjectsView } from "@/features/projects/components/projects-view";

export const metadata: Metadata = {
  title: "项目",
};

export default function ProjectsPage() {
  return <ProjectsView />;
}
