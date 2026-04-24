"use client";

import { useMutation } from "@tanstack/react-query";
import { createPaymentSession, type CreatePaymentSessionPayload } from "@/features/billing/api/billing.api";

export function useCreatePaymentSession() {
  return useMutation({
    mutationFn: (payload: CreatePaymentSessionPayload) => createPaymentSession(payload),
  });
}
