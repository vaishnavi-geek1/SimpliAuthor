import { apiPost, apiPut, apiGet, apiDelete } from '@/lib/api-client';

export type RegisterUserRequest = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  organizationName?: string;
  address?: string;
  zipCode?: string;
  workspaceType?: string;
  role?: string;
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

export type UserListResponse = {
  success: boolean;
  status: number;
  message: string;
  data: Array<{
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    status: string;
    workspaceId: string | null;
    createdAt: string;
    updatedAt: string;
    createdBy: string | null;
    updatedBy: string | null;
    address: string | null;
    zipCode: string | null;
  }>;
  count: number;
  errors: any;
  errorCode: any;
  timestamp: string;
};

export async function getUsers(page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc') {
  return apiGet<UserListResponse>(`/users?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`);
}

export async function deleteUser(userId: string) {
  return apiDelete(`/users/${encodeURIComponent(userId)}`);
}

export type UpdateUserRequest = {
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  status?: string;
  address?: string | null;
  zipCode?: string | null;
  phoneNumber?: string | null;
};

export async function updateUser(userId: string, body: UpdateUserRequest) {
  return apiPut(`/users/${encodeURIComponent(userId)}`, body);
}

export async function getUserById(userId: string) {
  return apiGet<any>(`/users/${encodeURIComponent(userId)}`);
}

