"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { dashboardKeys } from "@/features/dashboard/queries";
import { projectKeys } from "@/features/projects/queries";
import { calendarApi } from "./api";

export const calendarKeys = {
  events: ["calendar", "events"] as const,
};

export function useCalendarQuery() {
  return useQuery({
    queryKey: calendarKeys.events,
    queryFn: calendarApi.get,
  });
}

export function useCreateIssueMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: calendarApi.createIssue,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: calendarKeys.events });
      void queryClient.invalidateQueries({ queryKey: projectKeys.list });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.summary });
    },
  });
}
