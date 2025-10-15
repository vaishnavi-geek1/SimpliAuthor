"use client";

import { useMutation } from "@tanstack/react-query";
import { apiPost, apiPut } from "@/lib/api-client";

type LoginRequest = {
  email: string;
  password: string;
};

type LoginResponse = {
  token?: string;
  accessToken?: string;
  refreshToken?: string;
  user?: unknown;
  [key: string]: unknown;
};

export function useLogin() {
  return useMutation({
    mutationKey: ["auth", "login"],
    mutationFn: async ({ email, password }: LoginRequest) => {
      const res = await apiPost<LoginResponse>("/auth/login", { email, password });
      return res;
    },
  });
}


type ChangePasswordRequest = {
  currentPassword?: string;
  newPassword: string;
  confirmPassword: string;
};

type ChangePasswordResponse = {
  message?: string;
  [key: string]: unknown;
};

export function useChangePassword() {
  return useMutation({
    mutationKey: ["auth", "change-password"],
    mutationFn: async ({ currentPassword, newPassword, confirmPassword }: ChangePasswordRequest) => {
      // The API base will be taken from NEXT_PUBLIC_API_BASE_URL; our client prefixes with /api
      return await apiPut<ChangePasswordResponse>("/auth/change-password", {
        ...(currentPassword ? { currentPassword } : {}),
        newPassword,
        confirmPassword,
      });
    },
  });
}


