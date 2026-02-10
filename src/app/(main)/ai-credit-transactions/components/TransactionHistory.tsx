"use client";

import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import type { AICreditTransaction } from "@/store/feature/api/usage";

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
  return value >= 0 ? `+$${abs.toFixed(2)}` : `-$${abs.toFixed(2)}`;
}

/** Map API feature keys to display labels */
function getFeatureLabel(feature: string): string {
  const map: Record<string, string> = {
    COURSE_GENERATION: "AI Course Generation",
    IMAGE_CREATION: "AI Image Creation",
    TEXT_ENHANCEMENT: "AI Text Enhancement",
    VIDEO_GENERATION: "AI Video Generation",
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
  return (
    <TableHead
      className={`cursor-pointer select-none font-bold text-[#6B7280] hover:text-[#6B7280] ${className}`}
      onClick={() => onSort(column)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {isActive &&
          (sortDir === "asc" ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          ))}
      </span>
    </TableHead>
  );
}

interface TransactionHistoryProps {
  transactions: AICreditTransaction[];
  sortBy?: string;
  sortDir?: "asc" | "desc";
  onSort?: (column: string) => void;
  page?: number;
  size?: number;
  total?: number;
  onPageChange?: (page: number) => void;
}

export function TransactionHistory({
  transactions,
  sortBy = "dateTime",
  sortDir = "desc",
  onSort,
  page = 0,
  size = 10,
  total = 0,
  onPageChange,
}: TransactionHistoryProps) {
  const totalPages = Math.max(1, Math.ceil(total / size));
  const hasNext = page < totalPages - 1;
  const hasPrev = page > 0;
  const startItem = total > 0 ? page * size + 1 : 0;
  const endItem = total > 0 ? Math.min((page + 1) * size, total) : 0;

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
                <TableHeader>
                  <TableRow>
                    <SortableHead
                      label="Feature Used"
                      column="featureUsed"
                      sortBy={sortBy}
                      sortDir={sortDir}
                      onSort={onSort ?? (() => {})}
                    />
                    <SortableHead
                      label="Date & Time"
                      column="dateTime"
                      sortBy={sortBy}
                      sortDir={sortDir}
                      onSort={onSort ?? (() => {})}
                    />
                    <SortableHead
                      label="Used By"
                      column="usedBy"
                      sortBy={sortBy}
                      sortDir={sortDir}
                      onSort={onSort ?? (() => {})}
                    />
                    <TableHead className="text-right font-bold text-[#6B7280]">
                      Consumption
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="font-medium">
                        {getFeatureLabel(t.featureUsed)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDateTime(t.dateTime)}
                      </TableCell>
                      <TableCell>{t.usedBy}</TableCell>
                      <TableCell
                        className={`text-right font-medium ${
                          t.consumption >= 0
                            ? "text-green-600 dark:text-green-400"
                            : "text-destructive"
                        }`}
                      >
                        {formatConsumption(t.consumption)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {transactions.length > 0 && onPageChange && (
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Showing {startItem}-{endItem} of {total}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(page - 1)}
                    disabled={!hasPrev}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {page + 1} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(page + 1)}
                    disabled={!hasNext}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
