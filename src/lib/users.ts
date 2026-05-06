import { apiPost, apiPut, apiGet, apiDelete } from "@/lib/api-client";

export type RegisterUserRequest = {
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  organizationName?: string;
  address?: string;
  zipCode?: string;
  workspaceType?: string;
  role?: string;
  status?: string;
  workspaceId?: string;
};

export async function tenantRegistration(body: RegisterUserRequest) {
  return apiPost("/users/tenant-registration", body);
}

export async function activateTenant(otp: string) {
  return apiPut(`/users/activate-tenant?otp=${encodeURIComponent(otp)}`, {});
}

export async function registerUser(body: RegisterUserRequest) {
  return apiPost("/users/register", body);
}




export type User = {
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
};

export type UserListResponse = {
  success: boolean;
  status: number;
  message: string;
  data: {
    size: number;
    totalPages: number;
    hasPrevious: boolean;
    hasNext: boolean;
    currentPage: number;
    totalElements: number;
    users: User[];
  };
  count: number | null;
  errors: any | null;
  errorCode: any | null;
  timestamp: string;
};

export async function getUsers(
  page = 0,
  size = 10,
  sortBy = "createdAt",
  sortDir = "desc",
  workspaceId?: string,
  searchTerm?: string,
  role?: string,
  status?: string
) {
  const ws = workspaceId
    ? `&workspaceId=${encodeURIComponent(workspaceId)}`
    : "";

  // return apiGet<UserListResponse>(
  //   `/users?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}${ws}`
  // );
  // return apiGet<UserListResponse>(
  //   `/users?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}${ws}&search=${searchTerm || ""}&role=${role || ""
  //   }&status=${status || ""}`
  // );
  return apiGet<UserListResponse>(
    `/users?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}${ws}&search=${encodeURIComponent(
      searchTerm || ""
    )}&role=${encodeURIComponent(role || "")}&status=${encodeURIComponent(
      status || ""
    )}`
  );
}

export async function deleteUser(userId: string, workspaceId?: string) {
  const ws = workspaceId
    ? `?workspaceId=${encodeURIComponent(workspaceId)}`
    : "";
  return apiDelete(`/users/${encodeURIComponent(userId)}${ws}`);
}

export type UpdateUserRequest = {
  userId: string; // required by new API contract
  email?: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string | null; // API expects phoneNumber
  role?: string;
  status?: string;
  address?: string | null;
  zipCode?: string | null;
  workspaceId?: string; // required by API
};

export async function updateUser(body: UpdateUserRequest) {
  // New API expects PUT /users with userId in request body
  return apiPut(`/users`, body);
}

export async function getUserById(userId: string) {
  return apiGet<any>(`/users/${encodeURIComponent(userId)}`);
}
