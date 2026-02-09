"use client";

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
import { format } from "date-fns";
import type { AICreditTransaction } from "../types";

function formatConsumption(value: number): string {
  const abs = Math.abs(value);
  return value >= 0 ? `+$${abs.toFixed(2)}` : `-$${abs.toFixed(2)}`;
}

interface TransactionHistoryProps {
  transactions: AICreditTransaction[];
}

export function TransactionHistory({ transactions }: TransactionHistoryProps) {
  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle>Transaction History</CardTitle>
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
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-bold text-muted-foreground">Feature Used</TableHead>
                  <TableHead className="font-bold text-muted-foreground">Date &amp; Time</TableHead>
                  <TableHead className="font-bold text-muted-foreground">Used By</TableHead>
                  <TableHead className="text-right font-bold text-muted-foreground">Consumption</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">
                      {t.featureUsed}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(t.dateTime), "dd MMM yyyy, h:mm a")}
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
        )}
      </CardContent>
    </Card>
  );
}
