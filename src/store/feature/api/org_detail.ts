import { API_BASE_URL } from '@/lib/api-client';
import { getAuthTokenCookie } from '@/lib/auth';

const ORG_DETAIL_UPDATE_URL = `${API_BASE_URL}/api/organization-admin/organization`;

export type ContactDto = {
    fullName?: string;
    email?: string;
    phoneNumber?: string;
};

export type OrganizationDetailsRequest = {
    organizationName?: string;
    website?: string;
    address?: string;
    zipCode?: string;
    primaryContact: ContactDto;
    secondaryContact?: ContactDto;
};

export async function updateOrganizationDetails(payload: OrganizationDetailsRequest): Promise<void> {
    const token = getAuthTokenCookie();
    if (!token) throw new Error('Not authenticated');

    const res = await fetch(ORG_DETAIL_UPDATE_URL, {
        method: 'PUT',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    });

    if (!res.ok) {
        const text = await res.text();
        let errorMessage = text;
        // Try to parse JSON error first
        try {
            const data = JSON.parse(text);
            if (data.message) {
                errorMessage = data.message;
            }
        } catch (e) {
            // Ignore JSON parse error and throw text
        }
        throw new Error(errorMessage || `Failed to update organization details (${res.status})`);
    }
}