"use client";

import { useMutation } from "@tanstack/react-query";
import { apiPut } from "@/lib/api-client";

export type ActivateTenantResponse = {
  success?: boolean;
  status?: number;
  message?: string;
  [key: string]: unknown;
};

export function useActivateTenant() {
  return useMutation({
    mutationKey: ["users", "activate-tenant"],
    mutationFn: async (otp: string) => {
      const res = await apiPut<ActivateTenantResponse>(
        "/users/activate-tenant?otp=" + encodeURIComponent(otp),
        {}
      );
      return res;
    },
  });
}


