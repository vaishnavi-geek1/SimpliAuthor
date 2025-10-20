"use client";

import { useMutation, useQuery, useQueryClient, useInfiniteQuery, UseMutationResult, UseQueryResult } from "@tanstack/react-query";
import {
  AdminClientsParams,
  AdminClientsResponse,
  AdminClientDetailResponse,
  CreateAdminClientRequest,
  CreateAdminClientResponse,
  DeleteAdminClientResponse,
  getAdminClients,
  getAdminClientById,
  updateAdminClient,
  createAdminClient,
  deleteAdminClient,
  UpdateAdminClientRequest,
  UpdateAdminClientResponse,
} from "@/lib/clients";

export function useAdminClientsInfinite(initialParams: Omit<AdminClientsParams, 'page'> & { size?: number } = {}) {
  const size = initialParams.size ?? 12;
  const q = initialParams.q ?? "";
  const status = initialParams.status ?? "";
  const plan = initialParams.plan ?? "";
  const sortBy = initialParams.sortBy ?? "createdAt";
  const sortDirection = initialParams.sortDirection ?? "desc";
  
  return useInfiniteQuery({
    queryKey: ["adminClients", "infinite", { size, q, status, plan, sortBy, sortDirection }],
    queryFn: async ({ pageParam = 0 }) => {
      const page = Number(pageParam) || 0;
      const { data, count } = await getAdminClients({ 
        page, 
        size, 
        q, 
        status, 
        plan, 
        sortBy, 
        sortDirection 
      });
      return { items: data, total: count, page };
    },
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((acc, p) => acc + (p.items?.length ?? 0), 0);
      const total = lastPage.total;
      if (typeof total === 'number' && loaded >= total) return undefined;
      const count = lastPage.items?.length ?? 0;
      return count < size ? undefined : (lastPage.page + 1);
    },
    initialPageParam: 0,
  });
}

export function useAdminClient(clientId?: string, enabled?: boolean): UseQueryResult<AdminClientDetailResponse, Error> {
  return useQuery({
    queryKey: ["adminClient", clientId],
    queryFn: () => getAdminClientById(clientId as string),
    enabled: !!clientId && (enabled ?? true),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    refetchOnReconnect: "always",
  });
}

export function useCreateAdminClient(): UseMutationResult<CreateAdminClientResponse, Error, CreateAdminClientRequest> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body) => createAdminClient(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminClients"] });
    },
  });
}

export function useUpdateAdminClient(): UseMutationResult<UpdateAdminClientResponse, Error, { clientId: string; body: UpdateAdminClientRequest }> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ clientId, body }) => updateAdminClient(clientId, body),
    onSuccess: (_data, variables) => {
      // Invalidate the list and the specific detail query
      queryClient.invalidateQueries({ queryKey: ["adminClients"] });
      if (variables?.clientId) {
        queryClient.invalidateQueries({ queryKey: ["adminClient", variables.clientId] });
      }
    },
  });
}

export function useDeleteAdminClient(): UseMutationResult<DeleteAdminClientResponse, Error, { clientId: string; permanent?: boolean }> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ clientId, permanent }) => deleteAdminClient(clientId, !!permanent),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminClients"] });
    },
  });
}

