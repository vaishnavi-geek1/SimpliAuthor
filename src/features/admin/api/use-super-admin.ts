import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getSuperAdminUsers,
    createSuperAdminUser,
    updateSuperAdminUser,
    deleteSuperAdminUser,
    GetSuperAdminUsersParams,
    CreateSuperAdminUserPayload,
    UpdateSuperAdminUserPayload,
    SuperAdminUsersResponse
} from "@/features/admin/api/super-admin.api";

const SUPER_ADMIN_USERS_KEY = ["super-admin-users"] as const;

export function useSuperAdminUsers(params: GetSuperAdminUsersParams) {
    return useQuery({
        queryKey: [...SUPER_ADMIN_USERS_KEY, params],
        queryFn: () => getSuperAdminUsers(params),
    });
}

export function useCreateSuperAdminUser() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createSuperAdminUser,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: SUPER_ADMIN_USERS_KEY });
        },
    });
}

export function useUpdateSuperAdminUser() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateSuperAdminUser,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: SUPER_ADMIN_USERS_KEY });
        },
    });
}

export function useDeleteSuperAdminUser() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteSuperAdminUser,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: SUPER_ADMIN_USERS_KEY });
        },
    });
}
