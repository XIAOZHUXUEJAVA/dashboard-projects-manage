import { z } from "zod";

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  createdAt: z.string(),
});

export type User = z.infer<typeof userSchema>;

export const userInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "姓名至少 2 个字符")
    .max(20, "姓名最多 20 个字符"),
  email: z.email("请输入有效的邮箱地址"),
});

export type UserInput = z.infer<typeof userInputSchema>;

export const usersPageSchema = z.object({
  items: z.array(userSchema),
  page: z.number(),
  pageSize: z.number(),
  total: z.number(),
});

export type UsersPage = z.infer<typeof usersPageSchema>;
