import { z } from "zod";

export const memberSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.string(),
  email: z.string(),
  city: z.string(),
  offsetHours: z.number(),
  avatar: z.string(),
  online: z.boolean(),
  openIssues: z.number(),
});

export type Member = z.infer<typeof memberSchema>;

export const pastelToneSchema = z.enum([
  "lavender",
  "sky",
  "peach",
  "mint",
  "rose",
]);

export type PastelTone = z.infer<typeof pastelToneSchema>;

export const membersResponseSchema = z.object({
  items: z.array(memberSchema),
});

export type MembersResponse = z.infer<typeof membersResponseSchema>;
