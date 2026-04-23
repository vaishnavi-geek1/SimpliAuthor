import { ChevronDown, ChevronUp } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import type { AICreditTransaction } from "@/features/billing/api/usage.api";

/** Format date/time as "12 Jan 2024, 10:30 AM" */
function formatDateTime(dateStr: string): string {
  try {
    const formatted = format(new Date(dateStr), "dd MMM yyyy, h:mm a");
    return formatted.replace(/\b(am|pm)\b/gi, (m) => m.toUpperCase());
  } catch {
    return dateStr;
  }
}

function formatConsumption(value: number): string {
  const abs = Math.abs(value);
  return value >= 0 ? `+$${abs.toFixed(6)}` : `-$${abs.toFixed(6)}`;
}

/** Map API feature keys to display labels */
function getFeatureLabel(feature: string): string {
  const map: Record<string, string> = {
    COURSE_GENERATION: "AI Course Generation",
    IMAGE_CREATION: "AI Image Creation",
    TEXT_ENHANCEMENT: "AI Text Enhancement",
  };
  return map[feature] ?? feature;
}

function SortableHead({
  label,
  column,
  sortBy,
  sortDir,
  onSort,
  className = "",
}: {
  label: string;
  column: string;
  sortBy?: string;
  sortDir?: "asc" | "desc";
  onSort: (col: string) => void;
  className?: string;
}) {
  const isActive = sortBy === column;
  const sortState: "ascending" | "descending" | "none" =
    isActive ? (sortDir === "asc" ? "ascending" : "descending") : "none";

  return (
    <TableHead className={className} aria-sort={sortState}>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onSort(column);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSort(column);
          }
        }}
        className="group flex w-full items-center gap-1 py-3 text-left font-bold text-[#6B7280] hover:text-[#6B7280] cursor-pointer select-none bg-transparent border-0 px-0 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary"
        aria-label={`${label}, ${isActive ? `sorted ${sortDir === "asc" ? "ascending" : "descending"}` : "not sorted"}`}
      >
        {label}
        <span className={`transition-opacity ${isActive ? "opacity-100" : "opacity-0 group-hover:opacity-50"}`}>
          {isActive && sortDir === "asc" ? (
            <ChevronUp className="h-4 w-4" aria-hidden />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden />
          )}
        </span>
      </button>
    </TableHead>
  );
}

interface TransactionHistoryProps {
  transactions: AICreditTransaction[];
  sortBy?: string;
  sortDir?: "asc" | "desc";
  onSort?: (column: string) => void;
  isSorting?: boolean;
  page?: number;
  size?: number;
  total?: number;
  fetchNextPage?: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
}

export function TransactionHistory({
  transactions,
  sortBy = "dateTime",
  sortDir = "desc",
  onSort,
  isSorting = false,
  page = 0,
  size = 10,
  total = 0,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
}: TransactionHistoryProps) {
  // const observerTarget = useRef(null);
  // Manual Load More button implementation


  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-muted-foreground !mb-0">Transaction History</CardTitle>
        <CardDescription className="text-[#6B7280]">
          A complete history of your AI credit consumption for the selected
          period.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No transactions found for the selected period.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto rounded-md border">
              <Table>
                <caption className="sr-only">
                  AI credit transaction history listing feature used, date and time, user, model, and credit consumption.
                </caption>
                <TableHeader>
                  <TableRow>
                    <SortableHead
                      label="Feature Used"
                      column="featureUsed"
                      sortBy={sortBy}
                      sortDir={sortDir}
                      onSort={onSort ?? (() => { })}
                    />
                    <SortableHead
                      label="Date & Time"
                      column="dateTime"
                      sortBy={sortBy}
                      sortDir={sortDir}
                      onSort={onSort ?? (() => { })}
                    />
                    <SortableHead
                      label="Used By"
                      column="usedBy"
                      sortBy={sortBy}
                      sortDir={sortDir}
                      onSort={onSort ?? (() => { })}
                    />
                    <TableHead className="text-left font-bold text-[#6B7280]">
                      Model Used
                    </TableHead>
                    <TableHead className="text-right font-bold text-[#6B7280]">
                      Consumption
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody aria-busy={isSorting}>
                  {isSorting ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={`skel-${i}`}>
                        <TableCell><Skeleton className="h-5 w-32 rounded" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-28 rounded" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24 rounded" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20 rounded" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20 rounded" /></TableCell>
                      </TableRow>
                    ))
                  ) : (
                    transactions.map((t) => (
                      <TableRow key={t.id}>
                        <TableCell className="font-medium">
                          {getFeatureLabel(t.featureUsed)}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatDateTime(t.dateTime)}
                        </TableCell>
                        <TableCell>{t.usedBy}</TableCell>
                        <TableCell>
                          {t.customKey ? (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-white text-slate-700 border border-slate-200">
                              External
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-slate-100 text-slate-700">
                              Platform
                            </span>
                          )}
                        </TableCell>
                        <TableCell
                          className={`text-right font-medium ${t.customKey
                            ? "text-muted-foreground"
                            : typeof t.consumption === 'number' && t.consumption >= 0
                              ? "text-green-600 dark:text-green-400"
                              : "text-destructive"
                            }`}
                        >
                          {t.customKey
                            ? "-"
                            : typeof t.consumption === 'number'
                              ? formatConsumption(t.consumption)
                              : t.consumption}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            {hasNextPage && (
              <div className="mt-4 flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => fetchNextPage?.()}
                  disabled={isFetchingNextPage}
                  className="border-primary text-primary bg-primary/5 hover:bg-primary/10 hover:text-primary px-8"
                >
                  {isFetchingNextPage ? "Loading more..." : "Load more"}
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
