import { z } from "zod";

export const currentUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.string(),
  city: z.string(),
  offsetHours: z.number(),
  avatar: z.string(),
  createdAt: z.string(),
});

export type CurrentUser = z.infer<typeof currentUserSchema>;

export const loginInputSchema = z.object({
  email: z.email("请输入有效的邮箱地址"),
  password: z.string().min(6, "密码至少 6 位"),
});

export type LoginInput = z.infer<typeof loginInputSchema>;
