import { apiPost } from '@/lib/api-client';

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


