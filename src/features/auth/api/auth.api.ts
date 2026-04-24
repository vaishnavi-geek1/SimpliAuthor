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
  const res = await apiPost<ForgotPasswordResult>('/auth/forgot-password', payload);
  // Treat known inactive-user messages as errors even if success === true
  if (res && typeof res === 'object') {
    const message: string | undefined = (res as any).message || (res as any).data;
    if (typeof message === 'string') {
      const msg = message.toLowerCase();
      const indicatesInactive =
        msg.includes('not active') ||
        msg.includes('inactive') ||
        msg.includes('deactivated') ||
        msg.includes('disabled') ||
        msg.includes('blocked');
      if (indicatesInactive) {
        throw new Error(message);
      }
    }
  }
  return res;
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

// Resend verification API removed per requirements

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


