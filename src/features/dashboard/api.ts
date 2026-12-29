import { apiRequest } from "@/lib/api-client";
import {
  summarySchema,
  tasksResponseSchema,
  type Summary,
  type TasksResponse,
} from "./schema";

export const dashboardApi = {
  summary: () =>
    apiRequest<Summary>("/dashboard/summary", { schema: summarySchema }),
  myTasks: () =>
    apiRequest<TasksResponse>("/tasks/mine", { schema: tasksResponseSchema }),
};
