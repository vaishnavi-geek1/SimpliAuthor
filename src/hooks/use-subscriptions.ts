"use client";

import { useMutation } from "@tanstack/react-query";
import { requestSubscriptionChange, type SubscriptionChangeResponse } from "@/store/feature/api/subscriptions";

export function useRequestSubscriptionChange() {
  return useMutation<SubscriptionChangeResponse, any, void>({
    mutationKey: ["subscriptions", "request-change"],
    mutationFn: () => requestSubscriptionChange(),
  });
}


