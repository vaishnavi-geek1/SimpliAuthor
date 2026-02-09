"use client";

import { useMutation } from "@tanstack/react-query";
import { apiPut, apiGet } from "@/lib/api-client";

export type ActivateTenantResponse = {
  success?: boolean;
  status?: number;
  message?: string;
  [key: string]: unknown;
};

export function useActivateTenant() {
  return useMutation({
    mutationKey: ["users", "activate-tenant"],
    mutationFn: async ({ otp, password }: { otp: string; password?: string }) => {
      const res = await apiPut<ActivateTenantResponse>(
        "/users/activate-tenant?otp=" + encodeURIComponent(otp),
        { password }
      );
      return res;
    },
  });
}

export function useValidateActivationKey() {
  return useMutation({
    mutationKey: ["users", "validate-activation-key"],
    mutationFn: async (key: string) => {
      // Assuming this endpoint exists based on the pattern in register/reset-password
      // If not, we might need to adjust or rely on the final activation call.
      // For now, implementing as requested to "verify" first.
      const res = await apiGet<any>(
        "/users/activate-tenant/validate?key=" + encodeURIComponent(key)
      );
      return res;
    },
  });
}


