import { apiGet, apiPost } from '@/lib/api-client';

export type SubscriptionChangeRequest = {
  workspaceId?: string;
  requestedPlan?: string;
};

export type SubscriptionChangeResponse = {
  success?: boolean;
  message?: string;
  data?: unknown;
};

export async function requestSubscriptionChange(): Promise<SubscriptionChangeResponse> {
  return apiPost<SubscriptionChangeResponse>('/workspaces/subscription-change-request', {});
}


// Pending requests for SUPER_ADMIN approvals
export type PendingSubscriptionRequest = {
  id?: string;
  clientName?: string;
  currentPlan?: string;
  requestedPlan?: string;
  createdAt?: string;
  requestedAt?: string;
  [key: string]: unknown;
};

export type ListPendingRequestsParams = {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
};

type ListPendingRequestsResponse = {
  success?: boolean;
  status?: number;
  message?: string;
  data: PendingSubscriptionRequest[];
  count?: number;
};

export async function listPendingSubscriptionRequests(
  params: ListPendingRequestsParams = {}
): Promise<{ items: PendingSubscriptionRequest[]; total?: number }> {
  const { page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc' } = params;
  const search = new URLSearchParams({
    page: String(page),
    size: String(size),
    sortBy,
    sortDir,
  });
  const wrapper = await apiGet<ListPendingRequestsResponse>(`/admin/subscription-requests/pending?${search.toString()}`);
  const items = Array.isArray(wrapper?.data) ? wrapper.data : [];
  return { items, total: wrapper?.count };
}

export async function listApprovedSubscriptionRequests(
  params: ListPendingRequestsParams = {}
): Promise<{ items: PendingSubscriptionRequest[]; total?: number }> {
  const { page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc' } = params;
  const search = new URLSearchParams({
    page: String(page),
    size: String(size),
    sortBy,
    sortDir,
  });
  const wrapper = await apiGet<ListPendingRequestsResponse>(`/admin/subscription-requests/approved?${search.toString()}`);
  const items = Array.isArray(wrapper?.data) ? wrapper.data : [];
  return { items, total: wrapper?.count };
}

export async function listRejectedSubscriptionRequests(
  params: ListPendingRequestsParams = {}
): Promise<{ items: PendingSubscriptionRequest[]; total?: number }> {
  const { page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc' } = params;
  const search = new URLSearchParams({
    page: String(page),
    size: String(size),
    sortBy,
    sortDir,
  });
  const wrapper = await apiGet<ListPendingRequestsResponse>(`/admin/subscription-requests/rejected?${search.toString()}`);
  const items = Array.isArray(wrapper?.data) ? wrapper.data : [];
  return { items, total: wrapper?.count };
}

export async function approveSubscriptionRequest(requestId: string) {
  return apiPost<SubscriptionChangeResponse>(`/admin/subscription-requests/${requestId}/approve`, {});
}

export async function rejectSubscriptionRequest(requestId: string) {
  return apiPost<SubscriptionChangeResponse>(`/admin/subscription-requests/${requestId}/reject`, {});
}


