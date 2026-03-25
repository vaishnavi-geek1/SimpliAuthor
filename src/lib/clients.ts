import { apiDelete, apiGet, apiPost, apiPut } from "./api-client";
import type { Contact } from "@/types/course";

export type AdminClientsParams = {
  q?: string;
  status?: string;
  plan?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: string;
};

export type AdminClientSummary = {
  id?: string;
  name?: string;
  status?: string;
  plan?: string;
  users?: number;
  courses?: number;
  [key: string]: any;
};

export type AdminClientsResponse = {
  success?: boolean;
  message?: string;
  data: AdminClientSummary[];
  count?: number;
};

export async function getAdminClients(params: AdminClientsParams = {}): Promise<AdminClientsResponse> {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.status) search.set("status", params.status);
  if (params.plan) search.set("plan", params.plan);
  if (typeof params.page === 'number') search.set("page", String(params.page));
  if (typeof params.size === 'number') search.set("size", String(params.size));
  if (params.sortBy) search.set("sortBy", params.sortBy);
  if (params.sortDirection) search.set("sortDirection", params.sortDirection);
  const path = `/admin/clients${search.toString() ? `?${search.toString().replace(/\+/g, "%20")}` : ""}`;
  return apiGet<AdminClientsResponse>(path);
}

// ————————————————————————————————————————————————————————————————
// Client detail (GET by id)
export type AdminClientDetail = {
  id: string;
  name: string;
  status: string;
  billingPlan: string;
  subdomain?: string;
  website?: string;
  primaryContact?: Partial<Contact>;
  secondaryContact?: Partial<Contact>;
  [key: string]: any;
};

export type AdminClientDetailResponse = {
  success?: boolean;
  message?: string;
  data: AdminClientDetail;
};

export async function getAdminClientById(clientId: string): Promise<AdminClientDetailResponse> {
  return apiGet<AdminClientDetailResponse>(`/admin/clients/${encodeURIComponent(clientId)}`);
}

// ————————————————————————————————————————————————————————————————
// Create client (POST)
export type CreateAdminClientRequest = {
  name: string;
  status: string;
  billingPlan: string;
  subdomain?: string;
  website?: string;
  primaryContact?: Partial<Contact>;
  secondaryContact?: Partial<Contact>;
  address?: string;
  zipCode?: string;
};

export type CreateAdminClientResponse = {
  success?: boolean;
  message?: string;
  data: AdminClientDetail;
};

export async function createAdminClient(body: CreateAdminClientRequest): Promise<CreateAdminClientResponse> {
  return apiPost<CreateAdminClientResponse>(`/admin/clients`, body);
}

// ————————————————————————————————————————————————————————————————
// Update client (PUT)
export type UpdateAdminClientRequest = {
  name?: string;
  status?: string;
  billingPlan?: string;
  subdomain?: string;
  website?: string;
  primaryContact?: Partial<Contact>;
  secondaryContact?: Partial<Contact>;
  address?: string;
  zipCode?: string;
};

export type UpdateAdminClientResponse = {
  success?: boolean;
  message?: string;
  data: AdminClientDetail;
};

export async function updateAdminClient(clientId: string, body: UpdateAdminClientRequest): Promise<UpdateAdminClientResponse> {
  return apiPut<UpdateAdminClientResponse>(`/admin/clients/${encodeURIComponent(clientId)}`, body);
}

// ————————————————————————————————————————————————————————————————
// Delete client (DELETE)
export type DeleteAdminClientResponse = {
  success?: boolean;
  message?: string;
  data?: unknown;
};

export async function deleteAdminClient(clientId: string, permanentDelete = false): Promise<DeleteAdminClientResponse> {
  const query = permanentDelete ? `?permanentDelete=true` : "";
  return apiDelete<DeleteAdminClientResponse>(`/admin/clients/${encodeURIComponent(clientId)}${query}`);
}


