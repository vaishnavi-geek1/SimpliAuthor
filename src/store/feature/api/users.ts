import { API_BASE_URL } from '@/lib/api-client';
import { getAuthTokenCookie } from '@/lib/auth';

export type ActiveUser = {
  id?: string;
  userId?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
};

export type ActiveUsersResponse = {
  success: boolean;
  status: number;
  message: string;
  data: ActiveUser[];
};

export async function getActiveUsers(): Promise<ActiveUsersResponse> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const url = `${API_BASE_URL}/api/users/active`;
  const res = await fetch(url, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Failed to fetch active users (${res.status})`);
  }

  const data = await res.json();
  return data as ActiveUsersResponse;
}


