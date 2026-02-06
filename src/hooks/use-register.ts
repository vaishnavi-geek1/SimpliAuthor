"use client";

import { useMutation } from "@tanstack/react-query";
import { apiPost } from "@/lib/api-client";

export type RegisterRequest = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  organizationName?: string;
  address?: string;
  zipCode?: string;
  guid?: string;
};

export type RegisterResponse = {
  user?: unknown;
  token?: string;
  accessToken?: string;
  refreshToken?: string;
  [key: string]: unknown;
};

export function useRegister() {
  return useMutation({
    mutationKey: ["auth", "register"],
    mutationFn: async (payload: RegisterRequest) => {
      const res = await apiPost<RegisterResponse>("/users/tenant-registration", payload);
      return res;
    },
  });
}


