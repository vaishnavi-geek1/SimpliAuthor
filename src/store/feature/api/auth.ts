import { apiPost, apiGet } from '@/lib/api-client';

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

export type ForgotPasswordPayload = {
  email: string;
};

export type ForgotPasswordResult = {
  message?: string;
  success?: boolean;
  [key: string]: unknown;
};

export async function forgotPasswordApi(payload: ForgotPasswordPayload): Promise<ForgotPasswordResult> {
  return apiPost<ForgotPasswordResult>('/auth/forgot-password', payload);
}

export type ValidateResetKeyPayload = {
  key: string;
};

export type ValidateResetKeyResult = {
  success?: boolean;
  message?: string;
  data?: any;
  [key: string]: unknown;
};

export async function validateResetKeyApi(payload: ValidateResetKeyPayload): Promise<ValidateResetKeyResult> {
  return apiGet<ValidateResetKeyResult>(`/auth/validate-reset-password-key?key=${encodeURIComponent(payload.key)}`);
}

export type ResendVerificationPayload = {
  email: string;
};

export type ResendVerificationResult = {
  success?: boolean;
  message?: string;
  data?: any;
  [key: string]: unknown;
};

export async function resendVerificationApi(payload: ResendVerificationPayload): Promise<ResendVerificationResult> {
  return apiPost<ResendVerificationResult>('/auth/resend-verification-key', payload);
}

export type ResetPasswordPayload = {
  key: string;
  newPassword: string;
};

export type ResetPasswordResult = {
  success?: boolean;
  message?: string;
  data?: any;
  [key: string]: unknown;
};

export async function resetPasswordApi(payload: ResetPasswordPayload): Promise<ResetPasswordResult> {
  return apiPost<ResetPasswordResult>('/auth/reset-password', payload);
}

export type ValidateTokenPayload = {
  token: string;
};

export type ValidateTokenResult = {
  success?: boolean;
  message?: string;
  data?: any;
  user?: any;
  valid?: boolean;
  [key: string]: unknown;
};

export async function validateTokenApi(payload: ValidateTokenPayload): Promise<ValidateTokenResult> {
  return apiPost<ValidateTokenResult>('/auth/validate', payload);
}


