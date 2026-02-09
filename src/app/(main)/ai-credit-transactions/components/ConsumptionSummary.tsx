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
      <CardHeader>
        <CardTitle>Consumption Summary</CardTitle>
        <CardDescription>
          A summary of AI credits used in the selected period.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-border bg-muted/30 p-4"
            >
              <p className="text-sm font-medium text-muted-foreground">
                {item.label}
              </p>
              <p className="mt-1 text-xl font-semibold text-destructive">
                -{formatAmount(item.value)}
              </p>
            </div>
          ))}
          <div className="rounded-lg border-2 border-primary bg-primary/5 p-4">
            <p className="text-sm font-medium text-muted-foreground">
              Total Consumption
            </p>
            <p className="mt-1 text-xl font-bold text-foreground">
              -{formatAmount(summary.totalConsumption)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
