"use client";

import { useMutation, useQuery, useQueryClient, UseMutationResult, UseQueryResult } from "@tanstack/react-query";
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

export function useAdminClients(params: AdminClientsParams): UseQueryResult<AdminClientsResponse, Error> {
  const { q, plan, status } = params;
  return useQuery({
    queryKey: ["adminClients", { q: q || "", plan: plan || "all", status: status || "" }],
    queryFn: () => getAdminClients({ q, plan, status }),
    // Ensure fresh data after edits when navigating back to the list
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    refetchOnReconnect: "always",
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

