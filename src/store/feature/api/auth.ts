import { apiPost } from '@/lib/api-client';

export type LoginPayload = {
  email: string;
  password: string;
};

export type LoginResult = {
  token?: string;
  accessToken?: string;
  refreshToken?: string;
  [key: string]: unknown;
};

export async function loginApi(payload: LoginPayload): Promise<LoginResult> {
  return apiPost<LoginResult>('/auth/login', payload);
}


