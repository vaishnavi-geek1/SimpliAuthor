"use client";

import { useState, useEffect, useCallback } from "react";
import { DiamondPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ConsumptionSummary,
  TransactionHistory,
  AICreditsInfoPopover,
} from "./components";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { fetchAICreditTransactions, fetchConsumptionSummary } from "./services";
import type { AICreditTransaction, ConsumptionSummary as SummaryType, DateRange } from "./types";

export default function AICreditTransactionsPage() {
  const [dateRange, setDateRange] = useState<DateRange | null>(null);
  const [summary, setSummary] = useState<SummaryType | null>(null);
  const [transactions, setTransactions] = useState<AICreditTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [summaryData, txData] = await Promise.all([
        fetchConsumptionSummary(dateRange),
        fetchAICreditTransactions(dateRange),
      ]);
      setSummary(summaryData);
      setTransactions(txData);
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    loadData();
  }, [loadData]);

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
        <Button onClick={handleTopUp} className="shrink-0 bg-primary text-primary-foreground hover:bg-primary/90">
          <DiamondPlus className="mr-2 h-4 w-4" />
          Top Up AI Credits
        </Button>
      </div>

      {/* Filter section - below header, right-aligned */}
      <div className="mb-6 mt-2 flex justify-end gap-2">
        <DateRangePicker
          value={dateRange}
          onChange={(range) =>
            setDateRange(range ? { from: range.from, to: range.to } : null)
          }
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
          <ConsumptionSummary summary={summary} />
          <TransactionHistory transactions={transactions} />
        </div>
      )}
    </div>
  );
}
