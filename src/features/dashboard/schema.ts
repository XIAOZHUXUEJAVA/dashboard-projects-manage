import { z } from "zod";
import { memberSchema, pastelToneSchema } from "@/features/members/schema";
import { projectSchema } from "@/features/projects/schema";

export const greetingStatsSchema = z.object({
  updates: z.number(),
  dueToday: z.number(),
});

export const metricSchema = z.object({
  key: z.string(),
  label: z.string(),
  hint: z.string(),
  value: z.number(),
  delta: z.string(),
  deltaLabel: z.string(),
  tone: z.enum(["dark", "blue", "amber", "violet"]),
});

export const timelineItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  progress: z.number(),
  left: z.number(),
  width: z.number(),
  tone: pastelToneSchema,
  memberIds: z.array(z.string()),
  href: z.string(),
});

export const timelineRowSchema = z.object({
  id: z.string(),
  group: z.string(),
  items: z.array(timelineItemSchema),
});

export const timelineSchema = z.object({
  today: z.array(timelineRowSchema),
  week: z.array(timelineRowSchema),
});

export const sprintSchema = z.object({
  name: z.string(),
  range: z.string(),
  daysLeft: z.number(),
  done: z.number(),
  inProgress: z.number(),
  waiting: z.number(),
  total: z.number(),
  percent: z.number(),
});

export const hoursPointSchema = z.object({
  label: z.string(),
  actual: z.number(),
  planned: z.number(),
});

export const hoursSchema = z.object({
  totalLogged: z.number(),
  totalPlanned: z.number(),
  deltaPercent: z.number(),
  points: z.array(hoursPointSchema),
});

export const teamSchema = z.object({
  onlineCount: z.number(),
  members: z.array(memberSchema),
});

export const focusSchema = z.object({
  times: z.array(z.string()),
  days: z.array(z.string()),
  cells: z.array(z.array(z.number())),
});

export const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  code: z.string(),
  project: z.string(),
  ownerName: z.string(),
  ownerAvatar: z.string(),
  time: z.string(),
  done: z.boolean(),
});

export const meetingSchema = z.object({
  id: z.string(),
  title: z.string(),
  when: z.string(),
  startsIn: z.string().optional(),
  memberIds: z.array(z.string()),
  accepted: z.number(),
  pending: z.number(),
});

export const timezoneSchema = z.object({
  city: z.string(),
  offsetHours: z.number(),
});

export const summarySchema = z.object({
  greetingStats: greetingStatsSchema,
  metrics: z.array(metricSchema),
  timeline: timelineSchema,
  sprint: sprintSchema,
  hours: hoursSchema,
  team: teamSchema,
  focus: focusSchema,
  myDay: z.array(taskSchema),
  meetings: z.array(meetingSchema),
  projects: z.array(projectSchema),
  timezones: z.array(timezoneSchema),
});

export type GreetingStats = z.infer<typeof greetingStatsSchema>;
export type Metric = z.infer<typeof metricSchema>;
export type TimelineItem = z.infer<typeof timelineItemSchema>;
export type TimelineRow = z.infer<typeof timelineRowSchema>;
export type Timeline = z.infer<typeof timelineSchema>;
export type Sprint = z.infer<typeof sprintSchema>;
export type HoursPoint = z.infer<typeof hoursPointSchema>;
export type Hours = z.infer<typeof hoursSchema>;
export type Team = z.infer<typeof teamSchema>;
export type Focus = z.infer<typeof focusSchema>;
export type Summary = z.infer<typeof summarySchema>;
export type Task = z.infer<typeof taskSchema>;
export type Meeting = z.infer<typeof meetingSchema>;
export type Timezone = z.infer<typeof timezoneSchema>;

export const tasksResponseSchema = z.object({
  items: z.array(taskSchema),
});

export type TasksResponse = z.infer<typeof tasksResponseSchema>;
