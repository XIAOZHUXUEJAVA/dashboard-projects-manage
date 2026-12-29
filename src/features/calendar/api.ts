import { apiRequest } from "@/lib/api-client";
import {
  calendarIssueSchema,
  calendarResponseSchema,
  type CalendarIssue,
  type CalendarResponse,
  type IssueInput,
} from "./schema";

export const calendarApi = {
  get: () =>
    apiRequest<CalendarResponse>("/calendar", {
      schema: calendarResponseSchema,
    }),
  createIssue: (input: IssueInput) =>
    apiRequest<CalendarIssue>("/issues", {
      method: "POST",
      body: input,
      schema: calendarIssueSchema,
    }),
};
