"use client";

import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "./api";

export const dashboardKeys = {
  summary: ["dashboard", "summary"] as const,
  myTasks: ["tasks", "mine"] as const,
};

export function useSummaryQuery() {
  return useQuery({
    queryKey: dashboardKeys.summary,
    queryFn: dashboardApi.summary,
  });
}

export function useMyTasksQuery() {
  return useQuery({
    queryKey: dashboardKeys.myTasks,
    queryFn: dashboardApi.myTasks,
  });
}
