import { apiRequest } from "@/lib/api-client";
import { currentUserSchema, type LoginInput } from "./schema";

export const authApi = {
  login: (input: LoginInput) =>
    apiRequest<void>("/auth/login", { method: "POST", body: input }),
  logout: () => apiRequest<void>("/auth/logout", { method: "POST" }),
  me: () => apiRequest("/auth/me", { schema: currentUserSchema }),
};
