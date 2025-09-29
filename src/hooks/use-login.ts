"use client";

import { useMutation } from "@tanstack/react-query";
import { apiPost } from "@/lib/api-client";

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


