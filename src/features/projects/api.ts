import { apiRequest } from "@/lib/api-client";
import {
  projectSchema,
  projectsResponseSchema,
  type Project,
  type ProjectInput,
  type ProjectsResponse,
  type ProjectUpdateInput,
} from "./schema";

export const projectsApi = {
  list: () =>
    apiRequest<ProjectsResponse>("/projects", { schema: projectsResponseSchema }),
  create: (input: ProjectInput) =>
    apiRequest("/projects", {
      method: "POST",
      body: input,
      schema: projectSchema,
    }),
  update: (id: string, input: ProjectUpdateInput) =>
    apiRequest<Project>(`/projects/${id}`, {
      method: "PATCH",
      body: input,
      schema: projectSchema,
    }),
};
