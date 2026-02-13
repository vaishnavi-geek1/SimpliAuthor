"use client";

import { useState } from "react";
import { DiamondPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ConsumptionSummary,
  TransactionHistory,
  AICreditsInfoPopover,
} from "./components";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import {
  useConsumptionSummary,
  useTransactionHistory,
  type DateRange,
  type TransactionHistoryParams,
} from "@/hooks/use-ai-credits";

export default function AICreditTransactionsPage() {
  const [dateRange, setDateRange] = useState<DateRange>(null);
  const [txParams, setTxParams] = useState<TransactionHistoryParams>({
    page: 0,
    size: 10,
    sortBy: "dateTime",
    sortDir: "desc",
  });

  const { data: summary, isLoading: loadingSummary } = useConsumptionSummary(dateRange);
  const { data: txData, isLoading: loadingTransactions } = useTransactionHistory(
    dateRange,
    txParams
  );

  const loading = loadingSummary || loadingTransactions;
  const transactions = txData?.items ?? [];
  const total = txData?.total ?? 0;
  const totalPages = Math.ceil(total / (txParams.size ?? 10)) || 1;
  const currentPage = txParams.page ?? 0;

  const handleSort = (column: string) => {
    const isCurrent = txParams.sortBy === column;
    setTxParams((p) => ({
      ...p,
      sortBy: column,
      sortDir: isCurrent && p.sortDir === "desc" ? "asc" : "desc",
      page: 0,
    }));
  };

  const handlePageChange = (newPage: number) => {
    setTxParams((p) => ({ ...p, page: newPage }));
  };

  const handleShowAll = () => {
    setDateRange(null);
  };

  const handleTopUp = () => {
    // Placeholder - integrate with payment/top-up flow when available
    console.log("Top Up AI Credits clicked");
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
            <AICreditsInfoPopover />
          </div>
          <p className="text-sm text-[#6B7280] sm:text-base">
            View how your AI credits are being used across features.
          </p>
        </div>
        {/* Commented For Future USE */}
        {/* <Button onClick={handleTopUp} className="shrink-0 bg-primary text-primary-foreground hover:bg-primary/90">
          <DiamondPlus className="mr-2 h-4 w-4" />
          Top Up AI Credits
        </Button> */}
      </div>

      {/* Filter section - below header, right-aligned */}
      <div className="mb-6 mt-2 flex justify-end gap-2">
        <DateRangePicker
          value={dateRange}
          onChange={(range) => {
            setDateRange(range ? { from: range.from, to: range.to } : null);
            setTxParams((p) => ({ ...p, page: 0 }));
          }}
          placeholder="All Records"
          numberOfMonths={2}
          showApplyButton
          className="h-10 min-w-[240px] w-[240px] justify-start gap-2 px-3 text-[#6B7280]"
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
            page={currentPage}
            size={txParams.size ?? 10}
            total={total}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
}
