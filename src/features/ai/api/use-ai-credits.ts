"use client";

import { useQuery, useInfiniteQuery, keepPreviousData } from "@tanstack/react-query";
import {
  getConsumptionSummary,
  getTransactionHistory,
  formatDateForApi,
  type UsageParams,
  type ConsumptionSummary,
  type AICreditTransaction,
} from "@/features/billing/api/usage.api";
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

export function useInfiniteTransactionHistory(
  dateRange: DateRange,
  txParams: Omit<TransactionHistoryParams, "page"> = {}
) {
  const [workspaceId] = useCookie<string | null>("workspaceId", null);
  const { startDate, endDate } = getDateParams(dateRange);
  const { size = 10, sortBy = "dateTime", sortDir = "desc" } = txParams;

  const getParams = (pageParam: number): UsageParams => ({
    startDate,
    endDate,
    workspaceId: workspaceId ?? undefined,
    page: pageParam,
    size,
    sortBy,
    sortDir,
  });

  return useInfiniteQuery({
    queryKey: ["ai-credits", "transaction-history-infinite", startDate, endDate, workspaceId, size, sortBy, sortDir],
    queryFn: ({ pageParam = 0 }) => getTransactionHistory(getParams(pageParam as number)),
    initialPageParam: 0,
    placeholderData: keepPreviousData,
    refetchOnMount: "always",
    staleTime: 0,
    getNextPageParam: (lastPage, allPages) => {
      const loadedCount = allPages.flatMap((p) => p.items).length;
      const total = lastPage.total ?? 0;
      return loadedCount < total ? allPages.length : undefined;
    },
  });
}
