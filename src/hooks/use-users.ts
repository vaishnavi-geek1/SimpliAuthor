"use client";

import { useQuery } from "@tanstack/react-query";
import { getUsers } from "@/lib/users";

const USERS_KEY = ["users"] as const;

export function useUsersPaged(params: { page?: number; size?: number; sortBy?: string; sortDir?: 'asc' | 'desc'; workspaceId?: string }) {
  const page = params.page ?? 0;
  const size = params.size ?? 10;
  const sortBy = params.sortBy ?? 'createdAt';
  const sortDir = params.sortDir ?? 'desc';
  const workspaceId = params.workspaceId;
  return useQuery({
    queryKey: [...USERS_KEY, { page, size, sortBy, sortDir, workspaceId }],
    queryFn: () => getUsers(page, size, sortBy, sortDir, workspaceId),
    enabled: Boolean(workspaceId),
  });
}


