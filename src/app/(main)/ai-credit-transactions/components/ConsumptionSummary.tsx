"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ConsumptionSummary as SummaryType } from "@/store/feature/api/usage";

function formatAmount(amount: number): string {
  return amount >= 0 ? `$${amount.toFixed(2)}` : `-$${Math.abs(amount).toFixed(2)}`;
}

/** Map API feature keys to display labels */
function getFeatureLabel(feature: string): string {
  const map: Record<string, string> = {
    COURSE_GENERATION: "AI Course Generation",
    IMAGE_CREATION: "AI Image Creation",
    TEXT_ENHANCEMENT: "AI Text Enhancement",
    VIDEO_GENERATION: "AI Video Generation",
  };
  return map[feature] ?? feature.replace(/_/g, " ");
}

interface ConsumptionSummaryProps {
  summary: SummaryType | null;
}

export function ConsumptionSummary({ summary }: ConsumptionSummaryProps) {
  if (!summary) return null;

  const byFeature = summary.byFeature ?? [];
  const totalConsumption = summary.totalConsumption ?? 0;

  return (
    <Card>
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="!mb-0">Consumption Summary</CardTitle>
        <CardDescription className="m-0 text-[#6B7280]">
          A summary of AI credits used in the selected period.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4">
          {byFeature.map((item) => (
            <div
              key={item.feature}
              className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-4"
            >
              <p className="text-sm font-medium text-muted-foreground">
                {getFeatureLabel(item.feature)}
              </p>
              <p className="shrink-0 text-xl font-semibold text-destructive">
                {formatAmount(item.consumption)}
              </p>
            </div>
          ))}
          <div className="flex items-center justify-between gap-3 rounded-lg border border-primary bg-sky-100 p-4 dark:bg-sky-950/30">
            <p className="text-sm font-bold text-black dark:text-white">
              Total Consumption
            </p>
            <p className="shrink-0 text-xl font-bold text-primary">
              {formatAmount(totalConsumption)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
