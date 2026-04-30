import { apiGet } from "@/lib/api-client";

export type UsageParams = {
  startDate?: string; // yyyy-MM-dd
  endDate?: string; // yyyy-MM-dd
  workspaceId?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: "asc" | "desc";
};

/** Format Date to yyyy-MM-dd for API */
export function formatDateForApi(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** By-feature item from consumption-summary API */
export type ConsumptionByFeature = {
  feature: string;
  consumption: number;
  requestCount?: number;
};

export type ConsumptionSummaryResponse = {
  period?: { startDate?: string; endDate?: string };
  byFeature?: ConsumptionByFeature[];
  totalConsumption?: number;
  [key: string]: unknown;
};

export type ConsumptionSummary = {
  byFeature: ConsumptionByFeature[];
  totalConsumption: number;
};

function mapConsumptionResponse(data: ConsumptionSummaryResponse | null): ConsumptionSummary {
  const source = (data as any)?.data ?? data;
  const byFeature = Array.isArray(source?.byFeature)
    ? (source.byFeature as any[]).map((f) => ({
      feature: String(f?.feature ?? ""),
      consumption: Number(f?.consumption ?? 0),
      requestCount: typeof f?.requestCount === "number" ? f.requestCount : undefined,
    }))
    : [];
  const totalConsumption = Number(source?.totalConsumption ?? 0);
  return { byFeature, totalConsumption };
}

export async function getConsumptionSummary(
  params: Pick<UsageParams, "startDate" | "endDate" | "workspaceId">
): Promise<ConsumptionSummary> {
  const { startDate, endDate, workspaceId } = params;
  const search = new URLSearchParams();
  if (startDate) search.set("startDate", startDate);
  if (endDate) search.set("endDate", endDate);
  if (workspaceId) search.set("workspaceId", workspaceId);

  const path = `/usage/consumption-summary?${search.toString()}`;
  const res = await apiGet<{ data: ConsumptionSummaryResponse } | ConsumptionSummaryResponse>(path);
  const data =
    res && typeof res === "object" && "data" in res
      ? (res as { data: ConsumptionSummaryResponse }).data
      : (res as ConsumptionSummaryResponse);
  return mapConsumptionResponse(data ?? null);
}

/** Transaction item from API */
export type TransactionHistoryItem = {
  featureUsed?: string;
  dateTime?: string;
  usedBy?: string;
  consumption?: number | string;
  customKey?: boolean;
  [key: string]: unknown;
};

/** API response: data.items + data.totalElements */
export type TransactionHistoryResponse = {
  data?: {
    items?: TransactionHistoryItem[];
    totalElements?: number;
  };
  [key: string]: unknown;
};

export type AICreditTransaction = {
  id: string;
  featureUsed: string;
  dateTime: string;
  usedBy: string;
  consumption: number | string;
  customKey?: boolean;
};

function mapTransactionItem(item: TransactionHistoryItem, index: number): AICreditTransaction {
  const dt = item.dateTime ?? "";
  const feature = item.featureUsed ?? "Unknown";
  return {
    id: `${item.dateTime ?? ""}-${index}`,
    featureUsed: feature,
    dateTime: dt,
    usedBy: String(item.usedBy ?? "—"),
    consumption: item.consumption !== undefined ? item.consumption : 0,
    customKey: item.customKey,
  };
}

export async function getTransactionHistory(
  params: UsageParams
): Promise<{ items: AICreditTransaction[]; total?: number }> {
  const { startDate, endDate, workspaceId, page = 0, size = 10, sortBy = "dateTime", sortDir = "desc" } = params;
  const search = new URLSearchParams();
  if (startDate) search.set("startDate", startDate);
  if (endDate) search.set("endDate", endDate);
  if (workspaceId) search.set("workspaceId", workspaceId);
  search.set("page", String(page));
  search.set("size", String(size));
  search.set("sortBy", sortBy);
  search.set("sortDir", sortDir);

  const path = `/usage/transaction-history?${search.toString()}`;
  const res = await apiGet<TransactionHistoryResponse>(path);
  const data = res?.data;
  const list = Array.isArray(data?.items) ? data.items : [];
  const items = list.map((item, i) => mapTransactionItem(item, i));
  const total = typeof data?.totalElements === "number" ? data.totalElements : undefined;
  return { items, total };
}

export type LowCreditStatusResponse = {
  workspaceId: string;
  feature: string;
  currentBalance: number;
  warnBelow: number;
  blockBelow: number;
  status: "OK" | "WARN" | "BLOCK";
};

export async function getLowCreditStatus(feature: string): Promise<LowCreditStatusResponse | null> {
  const path = `/usage/low-credit-status?feature=${feature}`;
  const res = await apiGet<any>(path);
  
  // Handle both wrapped { data: { ... } } and direct { ... } responses
  const data = res?.data || res;
  
  if (data && typeof data.status === 'string') {
    return {
      workspaceId: data.workspaceId,
      feature: data.feature,
      currentBalance: Number(data.currentBalance),
      warnBelow: Number(data.warnBelow),
      blockBelow: Number(data.blockBelow),
      status: data.status as "OK" | "WARN" | "BLOCK"
    };
  }
  
  return null;
}
