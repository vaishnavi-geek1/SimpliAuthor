import { apiPost, apiPut } from '@/lib/api-client';

export type RegisterUserRequest = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  organizationName?: string;
  address?: string;
  zipCode?: string;
};

export async function tenantRegistration(body: RegisterUserRequest) {
  return apiPost('/users/tenant-registration', body);
}

export async function activateTenant(otp: string) {
  return apiPut(`/users/activate-tenant?otp=${encodeURIComponent(otp)}`, {});
}

export async function registerUser(body: RegisterUserRequest) {
  return apiPost('/users/register', body);
}

export async function login(body: { email: string; password: string }) {
  return apiPost('/auth/login', body);
}


