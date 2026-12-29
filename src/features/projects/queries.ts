"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { dashboardKeys } from "@/features/dashboard/queries";
import { projectsApi } from "./api";
import type { ProjectUpdateInput } from "./schema";

export const projectKeys = {
  list: ["projects", "list"] as const,
};

export function useProjectsQuery() {
  return useQuery({
    queryKey: projectKeys.list,
    queryFn: projectsApi.list,
  });
}

export function useCreateProjectMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: projectsApi.create,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.list });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.summary });
    },
  });
}

export function useUpdateProjectMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ProjectUpdateInput }) =>
      projectsApi.update(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.list });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.summary });
    },
  });
}
