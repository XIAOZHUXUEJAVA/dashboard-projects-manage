import { apiRequest } from "@/lib/api-client";
import {
  userSchema,
  usersPageSchema,
  type UserInput,
  type UsersPage,
} from "./schema";

export type UsersQueryParams = {
  page: number;
  pageSize: number;
  q?: string;
};

export const usersApi = {
  list: ({ page, pageSize, q }: UsersQueryParams) => {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (q) {
      params.set("q", q);
    }
    return apiRequest<UsersPage>(`/users?${params.toString()}`, {
      schema: usersPageSchema,
    });
  },
  create: (input: UserInput) =>
    apiRequest("/users", { method: "POST", body: input, schema: userSchema }),
  update: (id: string, input: UserInput) =>
    apiRequest(`/users/${id}`, { method: "PUT", body: input, schema: userSchema }),
  remove: (id: string) =>
    apiRequest<void>(`/users/${id}`, { method: "DELETE" }),
};
