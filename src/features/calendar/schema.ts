import { z } from "zod";
import { pastelToneSchema } from "@/features/members/schema";
import { projectPrioritySchema } from "@/features/projects/schema";

export const meetingSchema = z.object({
  id: z.string(),
  title: z.string(),
  date: z.string(),
  start: z.string(),
  end: z.string(),
  location: z.string(),
  memberIds: z.array(z.string()),
});

export type Meeting = z.infer<typeof meetingSchema>;

export const calendarIssueSchema = z.object({
  id: z.string(),
  code: z.string(),
  title: z.string(),
  dueDate: z.string(),
  projectId: z.string(),
  projectCode: z.string(),
  projectName: z.string(),
  projectSlug: z.string(),
  tone: pastelToneSchema,
  priority: projectPrioritySchema,
  done: z.boolean(),
  assigneeId: z.string(),
});

export type CalendarIssue = z.infer<typeof calendarIssueSchema>;

export const calendarResponseSchema = z.object({
  meetings: z.array(meetingSchema),
  issues: z.array(calendarIssueSchema),
});

export type CalendarResponse = z.infer<typeof calendarResponseSchema>;

export const issueInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "请输入问题标题")
    .max(80, "标题最多 80 个字符"),
  projectId: z.string().min(1, "请选择所属项目"),
  dueDate: z.string().min(1, "请选择到期日"),
  assigneeId: z.string().min(1, "请选择负责人"),
  priority: projectPrioritySchema,
});

export type IssueInput = z.infer<typeof issueInputSchema>;
