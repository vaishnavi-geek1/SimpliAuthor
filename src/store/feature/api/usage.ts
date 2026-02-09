import { apiGet } from "@/lib/api-client";

export type UsageParams = {
  startDate?: string; // yyyy-MM-dd
  endDate?: string; // yyyy-MM-dd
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
  const byFeature = Array.isArray(data?.byFeature)
    ? data.byFeature.map((f) => ({
        feature: String(f?.feature ?? ""),
        consumption: Number(f?.consumption ?? 0),
        requestCount: typeof f?.requestCount === "number" ? f.requestCount : undefined,
      }))
    : [];
  const totalConsumption = Number(data?.totalConsumption ?? 0);
  return { byFeature, totalConsumption };
}

export async function getConsumptionSummary(
  params: Pick<UsageParams, "startDate" | "endDate">
): Promise<ConsumptionSummary> {
  const { startDate, endDate } = params;
  const search = new URLSearchParams();
  if (startDate) search.set("startDate", startDate);
  if (endDate) search.set("endDate", endDate);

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
  id?: string;
  featureUsed?: string;
  feature?: string;
  dateTime?: string;
  createdAt?: string;
  usedBy?: string;
  consumption?: number;
  amount?: number;
  [key: string]: unknown;
};

export type TransactionHistoryResponse = {
  data?: TransactionHistoryItem[];
  content?: TransactionHistoryItem[];
  items?: TransactionHistoryItem[];
  [key: string]: unknown;
};

export type AICreditTransaction = {
  id: string;
  featureUsed: string;
  dateTime: string;
  usedBy: string;
  consumption: number;
};

function mapTransactionItem(item: TransactionHistoryItem): AICreditTransaction {
  const dt = item.dateTime ?? item.createdAt ?? "";
  const amount = item.consumption ?? item.amount ?? 0;
  const feature = item.featureUsed ?? item.feature ?? "Unknown";
  return {
    id: String(item.id ?? Math.random().toString(36).slice(2)),
    featureUsed: feature,
    dateTime: dt,
    usedBy: String(item.usedBy ?? "—"),
    consumption: Number(amount),
  };
}

export async function getTransactionHistory(
  params: UsageParams
): Promise<{ items: AICreditTransaction[]; total?: number }> {
  const { startDate, endDate, page = 0, size = 10, sortBy = "createdAt", sortDir = "desc" } = params;
  const search = new URLSearchParams();
  if (startDate) search.set("startDate", startDate);
  if (endDate) search.set("endDate", endDate);
  search.set("page", String(page));
  search.set("size", String(size));
  search.set("sortBy", sortBy);
  search.set("sortDir", sortDir);

  const path = `/usage/transaction-history?${search.toString()}`;
  const res = await apiGet<TransactionHistoryResponse>(path);
  const list = res?.data ?? res?.content ?? res?.items ?? [];
  const items = Array.isArray(list) ? list.map(mapTransactionItem) : [];
  const total = (res as any)?.total ?? (res as any)?.totalElements ?? (res as any)?.count;
  return { items, total };
}
