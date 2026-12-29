"use client";

import { useQuery } from "@tanstack/react-query";
import { membersApi } from "./api";

export const memberKeys = {
  list: ["members", "list"] as const,
};

export function useMembersQuery() {
  return useQuery({
    queryKey: memberKeys.list,
    queryFn: membersApi.list,
  });
}
