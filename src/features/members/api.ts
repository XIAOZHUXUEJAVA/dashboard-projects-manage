import { apiRequest } from "@/lib/api-client";
import { membersResponseSchema, type MembersResponse } from "./schema";

export const membersApi = {
  list: () =>
    apiRequest<MembersResponse>("/members", { schema: membersResponseSchema }),
};
