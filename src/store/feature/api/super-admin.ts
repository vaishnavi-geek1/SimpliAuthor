import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api-client';

export type SuperAdminRole = 'SUPER_ADMIN' | 'BILLING_ADMIN' | 'CO_ADMIN' | 'TENANT' | 'AUTHOR' | 'ADMIN';

export type SuperAdminUserStatus = 'ACTIVE' | 'SUSPENDED';

export type SuperAdminUser = {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
    role: SuperAdminRole;
    status: SuperAdminUserStatus;
    workspaceId?: string;
    createdAt: string;
    updatedAt: string;
    createdBy?: string;
    updatedBy?: string;
};

export type SuperAdminUsersResponse = {
    success: boolean;
    status: number;
    data: {
        users: SuperAdminUser[];
        totalUsers: number;
        totalPages: number;
        currentPage: number;
        hasNext: boolean;
    };
};

export type GetSuperAdminUsersParams = {
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: 'asc' | 'desc';
    search?: string;
    role?: string;
    status?: string;
};

export async function getSuperAdminUsers(params: GetSuperAdminUsersParams): Promise<SuperAdminUsersResponse> {
    const query = new URLSearchParams();
    if (params.page !== undefined) query.append('page', params.page.toString());
    if (params.size !== undefined) query.append('size', params.size.toString());
    if (params.sortBy) query.append('sortBy', params.sortBy);
    if (params.sortDir) query.append('sortDir', params.sortDir);
    if (params.search) query.append('search', params.search);
    if (params.role) query.append('role', params.role);
    if (params.status) query.append('status', params.status);

    return apiGet<SuperAdminUsersResponse>(`/super-admin/users?${query.toString()}`);
}

export type CreateSuperAdminUserPayload = {
    email: string;
    password?: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
    role: SuperAdminRole;
};

export async function createSuperAdminUser(payload: CreateSuperAdminUserPayload): Promise<any> {
    return apiPost('/super-admin/users', payload);
}

export type UpdateSuperAdminUserPayload = {
    userId: string;
    email?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    role?: SuperAdminRole;
    status?: SuperAdminUserStatus;
};

export async function updateSuperAdminUser(payload: UpdateSuperAdminUserPayload): Promise<any> {
    return apiPut('/super-admin/users', payload);
}

export async function deleteSuperAdminUser(userId: string): Promise<any> {
    return apiDelete(`/super-admin/users/${userId}`);
}
