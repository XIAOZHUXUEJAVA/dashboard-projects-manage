import { z } from "zod";
import { pastelToneSchema } from "@/features/members/schema";

export const projectHealthSchema = z.enum(["on_track", "at_risk", "off_track"]);
export const projectPrioritySchema = z.enum(["low", "medium", "high", "urgent"]);
export const projectStatusSchema = z.enum([
  "planned",
  "active",
  "paused",
  "completed",
]);

export const projectSchema = z.object({
  id: z.string(),
  code: z.string(),
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  leadId: z.string(),
  progress: z.number(),
  health: projectHealthSchema,
  priority: projectPrioritySchema,
  status: projectStatusSchema,
  targetDate: z.string(),
  issuesDone: z.number(),
  issuesTotal: z.number(),
  tone: pastelToneSchema,
});

export type Project = z.infer<typeof projectSchema>;
export type ProjectHealth = z.infer<typeof projectHealthSchema>;
export type ProjectPriority = z.infer<typeof projectPrioritySchema>;
export type ProjectStatus = z.infer<typeof projectStatusSchema>;

export const projectsResponseSchema = z.object({
  items: z.array(projectSchema),
  total: z.number(),
});

export type ProjectsResponse = z.infer<typeof projectsResponseSchema>;

export const projectInputSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "项目代号至少 2 个字符")
    .max(4, "项目代号最多 4 个字符")
    .regex(/^[A-Za-z]+$/, "项目代号仅支持英文字母"),
  name: z.string().trim().min(2, "请输入项目名称").max(40, "名称最多 40 个字符"),
  description: z
    .string()
    .trim()
    .min(2, "请填写一句话描述")
    .max(80, "描述最多 80 个字符"),
  leadId: z.string().min(1, "请选择负责人"),
  priority: projectPrioritySchema,
  targetDate: z.string().min(1, "请选择目标日期"),
});

export type ProjectInput = z.infer<typeof projectInputSchema>;

export const projectUpdateInputSchema = z.object({
  status: projectStatusSchema,
});

export type ProjectUpdateInput = z.infer<typeof projectUpdateInputSchema>;
