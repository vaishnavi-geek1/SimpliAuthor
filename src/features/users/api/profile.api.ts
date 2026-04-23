import { API_BASE_URL, ApiError } from '@/lib/api-client';
import { getAuthTokenCookie } from '@/lib/auth';

// API wrapper response type
export type ApiResponse<T> = {
    success: boolean;
    status: number;
    data: T;
    count: number | null;
    errorCode: string | null;
    timestamp: string;
    message: string;
};

export type ProfileResponseDto = {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
    profileImageId: string | null;
    profileImage: {
        id: string;
        fileUrl: string;
        originalFilename: string;
        contentType: string;
        fileSize: number;
    } | null;
    role: string;
    status: string;
    workspaceId: string;
    createdAt: string;
    updatedAt: string;
    createdBy: string;
    updatedBy: string | null;
};

export async function getProfile(): Promise<ProfileResponseDto> {
    const token = getAuthTokenCookie();
    if (!token) throw new Error('Not authenticated');

    const url = `${API_BASE_URL}/api/profile`;
    const res = await fetch(url, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Failed to fetch profile (${res.status})`);
    }

    const response = await res.json() as ApiResponse<ProfileResponseDto>;
    return response.data;
}

export type UpdateProfileDto = {
    firstName: string;
    lastName: string;
    phoneNumber: string;
    profileImage?: File | null;
    profileImageId?: string;
};

export async function updateProfile(data: UpdateProfileDto): Promise<ProfileResponseDto> {
    const token = getAuthTokenCookie();
    if (!token) throw new Error('Not authenticated');

    const formData = new FormData();
    formData.append('firstName', data.firstName);
    formData.append('lastName', data.lastName);
    formData.append('phoneNumber', data.phoneNumber);

    if (data.profileImage) {
        formData.append('profileImage', data.profileImage);
    }
    if (data.profileImageId) {
        formData.append('profileImageId', data.profileImageId);
    }

    const url = `${API_BASE_URL}/api/profile`;
    const res = await fetch(url, {
        method: 'PUT',
        headers: {
            Authorization: `Bearer ${token}`,
            // Content-Type is minimal for multipart/form-data, browser sets boundary
        },
        body: formData,
    });

    if (!res.ok) {
        const text = await res.text();
        // Parse error if JSON
        try {
            const jsonError = JSON.parse(text);
            throw new Error(jsonError.message || `Failed to update profile (${res.status})`);
        } catch {
            throw new Error(text || `Failed to update profile (${res.status})`);
        }
    }

    const response = await res.json() as ApiResponse<ProfileResponseDto>;
    return response.data;
}
