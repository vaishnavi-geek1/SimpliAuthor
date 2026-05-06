"use client";

import { useState, useCallback } from "react";
import { Gem } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ConsumptionSummary,
  TransactionHistory,
  AICreditsInfoSheet,
} from "./components";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import {
  useConsumptionSummary,
  useInfiniteTransactionHistory,
  type DateRange,
  type TransactionHistoryParams,
} from "@/features/ai/api/use-ai-credits";
import { TopUpAICreditsModal } from "./components/TopUpAICreditsModal";

export default function AICreditTransactionsPage() {
  const [dateRange, setDateRange] = useState<DateRange>(null);
  const [txParams, setTxParams] = useState<Omit<TransactionHistoryParams, "page">>({
    size: 10,
    sortBy: "dateTime",
    sortDir: "desc",
  });

  const { data: summary, isLoading: loadingSummary } = useConsumptionSummary(dateRange);
  const {
    data: txData,
    isLoading: loadingTransactions,
    isFetching: isFetchingTransactions,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteTransactionHistory(dateRange, txParams);
  const [isTopUpSheetOpen, setIsTopUpSheetOpen] = useState(false);

  const transactions = txData?.pages.flatMap((page) => page.items) ?? [];
  // Only show full-page loading on initial load (no data yet). Sort/refetch keeps content visible.
  const loading = loadingSummary || (loadingTransactions && transactions.length === 0);
  const total = txData?.pages[0]?.total ?? 0;

  const handleSort = useCallback((column: string) => {
    setTxParams((p) => {
      const isSameColumn = p.sortBy === column;
      const nextDir: "asc" | "desc" =
        isSameColumn && p.sortDir === "desc" ? "asc" : "desc";
      return { ...p, sortBy: column, sortDir: nextDir };
    });
  }, []);

  const handleShowAll = () => {
    setDateRange(null);
  };

  const handleTopUp = () => {
    setIsTopUpSheetOpen(true)
  };

  const hasActiveFilter = !!dateRange?.from || !!dateRange?.to;

  return (
    <div className="container mx-auto p-4 md:p-8">
      {/* Top header - title, info, Top Up button */}
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              AI Credit Transactions
            </h1>
            <AICreditsInfoSheet />
          </div>
          <p className="text-sm text-slate-700 sm:text-base">
            View how your AI credits are being used across features.
          </p>
        </div>
        {/* <Button onClick={handleTopUp} variant="secondary">
          <Gem className="mr-2 h-4 w-4" />
          Top Up AI Credits
        </Button> */}
      </div>

      {/* Filter section - below header, right-aligned */}
      <div className="mb-6 mt-2 flex justify-end gap-2">
        <DateRangePicker
          value={dateRange}
          onChange={(range) => {
            setDateRange(range ? { from: range.from, to: range.to } : null);
          }}
          placeholder="All Records"
          numberOfMonths={2}
          showApplyButton
          className="h-10 min-w-[240px] w-[240px] justify-start gap-2 px-3"
        />
        {hasActiveFilter && (
          <Button variant="ghost" size="sm" onClick={handleShowAll} className="font-semibold">
            Show All
          </Button>
        )}
      </div>

      {loading ? (
        <div className="space-y-6">
          <div className="h-48 animate-pulse rounded-lg bg-muted" />
          <div className="h-64 animate-pulse rounded-lg bg-muted" />
        </div>
      ) : (
        <div className="space-y-8">
          <ConsumptionSummary summary={summary ?? null} />
          <TransactionHistory
            transactions={transactions}
            sortBy={txParams.sortBy}
            sortDir={txParams.sortDir}
            onSort={handleSort}
            total={total}
            isSorting={isFetchingTransactions && !isFetchingNextPage}
            fetchNextPage={fetchNextPage}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
          />
        </div>
      )}
      {isTopUpSheetOpen && (
        <TopUpAICreditsModal
          isOpen={isTopUpSheetOpen}
          onOpenChange={setIsTopUpSheetOpen}
          onTopUp={handleTopUp}
        />
      )}
    </div>


  );
}