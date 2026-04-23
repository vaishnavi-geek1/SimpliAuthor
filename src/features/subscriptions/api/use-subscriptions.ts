"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { requestSubscriptionChange, type SubscriptionChangeResponse, listPendingSubscriptionRequests, type ListPendingRequestsParams, listApprovedSubscriptionRequests, listRejectedSubscriptionRequests, approveSubscriptionRequest, rejectSubscriptionRequest } from "@/features/subscriptions/api/subscriptions.api";

export function useRequestSubscriptionChange() {
  return useMutation<SubscriptionChangeResponse, any, void>({
    mutationKey: ["subscriptions", "request-change"],
    mutationFn: () => requestSubscriptionChange(),
  });
}


export function usePendingSubscriptionRequests(params: ListPendingRequestsParams = {}) {
  return useQuery({
    queryKey: ["subscriptions", "pending", params],
    queryFn: () => listPendingSubscriptionRequests(params),
  });
}

export function useApprovedSubscriptionRequests(params: ListPendingRequestsParams = {}) {
  return useQuery({
    queryKey: ["subscriptions", "approved", params],
    queryFn: () => listApprovedSubscriptionRequests(params),
  });
}

export function useRejectedSubscriptionRequests(params: ListPendingRequestsParams = {}) {
  return useQuery({
    queryKey: ["subscriptions", "rejected", params],
    queryFn: () => listRejectedSubscriptionRequests(params),
  });
}

export function useApproveSubscriptionRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["subscriptions", "approve"],
    mutationFn: (requestId: string) => approveSubscriptionRequest(requestId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["subscriptions", "pending"] });
      qc.invalidateQueries({ queryKey: ["subscriptions", "approved"] });
    },
  });
}

export function useRejectSubscriptionRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["subscriptions", "reject"],
    mutationFn: (requestId: string) => rejectSubscriptionRequest(requestId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["subscriptions", "pending"] });
      qc.invalidateQueries({ queryKey: ["subscriptions", "rejected"] });
    },
  });
}


