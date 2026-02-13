"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getConsumptionSummary,
  getTransactionHistory,
  formatDateForApi,
  type UsageParams,
  type ConsumptionSummary,
  type AICreditTransaction,
} from "@/store/feature/api/usage";
import { useCookie } from "@/hooks/use-cookie";

export type DateRange = { from?: Date; to?: Date } | null;

/** When no date range, use current date for both start and end */
function getDateParams(dateRange: DateRange): { startDate?: string; endDate?: string } {
  const today = new Date();
  if (dateRange === null) {
    return {};
  }
  if (dateRange?.from && dateRange?.to) {
    return {
      startDate: formatDateForApi(dateRange.from),
      endDate: formatDateForApi(dateRange.to),
    };
  }
  return {
    startDate: formatDateForApi(today),
    endDate: formatDateForApi(today),
  };
}

export function useConsumptionSummary(dateRange: DateRange) {
  const [workspaceId] = useCookie<string | null>("workspaceId", null);
  const { startDate, endDate } = getDateParams(dateRange);
  return useQuery<ConsumptionSummary>({
    queryKey: ["ai-credits", "consumption-summary", startDate, endDate, workspaceId],
    queryFn: () =>
      getConsumptionSummary({ startDate, endDate, workspaceId: workspaceId ?? undefined }),
  });
}

export type TransactionHistoryParams = {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: "asc" | "desc";
};

export function useTransactionHistory(
  dateRange: DateRange,
  txParams: TransactionHistoryParams = {}
) {
  const [workspaceId] = useCookie<string | null>("workspaceId", null);
  const { startDate, endDate } = getDateParams(dateRange);
  const { page = 0, size = 10, sortBy = "dateTime", sortDir = "desc" } = txParams;
  const params: UsageParams = {
    startDate,
    endDate,
    workspaceId: workspaceId ?? undefined,
    page,
    size,
    sortBy,
    sortDir,
  };
  return useQuery<{ items: AICreditTransaction[]; total?: number }>({
    queryKey: ["ai-credits", "transaction-history", params],
    queryFn: () => getTransactionHistory(params),
  });
}
