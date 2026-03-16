"use client";

import { useMutation } from "@tanstack/react-query";
import { createPaymentSession, type CreatePaymentSessionPayload } from "@/store/feature/api/billing";

export function useCreatePaymentSession() {
  return useMutation({
    mutationFn: (payload: CreatePaymentSessionPayload) => createPaymentSession(payload),
  });
}
