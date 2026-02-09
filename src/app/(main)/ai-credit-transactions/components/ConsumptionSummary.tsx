"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ConsumptionSummary as SummaryType } from "../types";

function formatAmount(amount: number): string {
  return amount >= 0 ? `$${amount.toFixed(2)}` : `-$${Math.abs(amount).toFixed(2)}`;
}

interface ConsumptionSummaryProps {
  summary: SummaryType | null;
}

export function ConsumptionSummary({ summary }: ConsumptionSummaryProps) {
  if (!summary) return null;

  const items = [
    { label: "AI Course Generation", value: summary.aiCourseGeneration },
    { label: "AI Image Creation", value: summary.aiImageCreation },
    { label: "AI Text Enhancement", value: summary.aiTextEnhancement },
    { label: "AI Video Generation", value: summary.aiVideoGeneration ?? 0 },
  ];

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle>Consumption Summary</CardTitle>
        <CardDescription className="text-[#6B7280]">
          A summary of AI credits used in the selected period.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4">
          {items.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-4"
            >
              <p className="text-sm font-medium text-muted-foreground">
                {item.label}
              </p>
              <p className="shrink-0 text-xl font-semibold text-destructive">
                -{formatAmount(item.value)}
              </p>
            </div>
          ))}
          <div className="flex items-center justify-between gap-3 rounded-lg border border-primary bg-sky-100 p-4 dark:bg-sky-950/30">
            <p className="text-sm font-bold text-black dark:text-white">
              Total Consumption
            </p>
            <p className="shrink-0 text-xl font-bold text-primary">
              -{formatAmount(summary.totalConsumption)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
