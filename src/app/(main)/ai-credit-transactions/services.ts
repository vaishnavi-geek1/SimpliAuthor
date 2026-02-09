/** Dummy AI credit service - replace with API calls when backend is ready */

import type { AICreditTransaction, ConsumptionSummary, DateRange } from "./types";

const DUMMY_TRANSACTIONS: AICreditTransaction[] = [
  {
    id: "1",
    featureUsed: "AI Course Generation",
    dateTime: "2024-01-12T10:30:00Z",
    usedBy: "Ravi Ranjan",
    consumption: -0.5,
  },
  {
    id: "2",
    featureUsed: "Voucher Applied",
    dateTime: "2024-01-10T09:00:00Z",
    usedBy: "System",
    consumption: 5.0,
  },
  {
    id: "3",
    featureUsed: "AI Image Creation",
    dateTime: "2024-01-08T14:15:00Z",
    usedBy: "Ravi Ranjan",
    consumption: -0.15,
  },
  {
    id: "4",
    featureUsed: "AI Text Enhancement",
    dateTime: "2024-01-05T11:20:00Z",
    usedBy: "Ravi Ranjan",
    consumption: -0.25,
  },
  {
    id: "5",
    featureUsed: "AI Course Generation",
    dateTime: "2024-01-03T16:45:00Z",
    usedBy: "Ravi Ranjan",
    consumption: -0.35,
  },
  {
    id: "6",
    featureUsed: "AI Image Creation",
    dateTime: "2023-12-28T09:30:00Z",
    usedBy: "Ravi Ranjan",
    consumption: -0.15,
  },
  {
    id: "7",
    featureUsed: "AI Course Generation",
    dateTime: "2023-12-20T13:00:00Z",
    usedBy: "Ravi Ranjan",
    consumption: -0.5,
  },
  {
    id: "8",
    featureUsed: "Voucher Applied",
    dateTime: "2023-09-01T08:00:00Z",
    usedBy: "System",
    consumption: 5.0,
  },
];

function filterByDateRange(
  transactions: AICreditTransaction[],
  range: DateRange | null
): AICreditTransaction[] {
  if (!range?.from && !range?.to) return transactions;
  return transactions.filter((t) => {
    const d = new Date(t.dateTime);
    if (range.from && d < range.from) return false;
    if (range.to) {
      const endOfDay = new Date(range.to);
      endOfDay.setHours(23, 59, 59, 999);
      if (d > endOfDay) return false;
    }
    return true;
  });
}

function computeSummary(transactions: AICreditTransaction[]): ConsumptionSummary {
  const summary = {
    aiCourseGeneration: 0,
    aiImageCreation: 0,
    aiTextEnhancement: 0,
    aiVideoGeneration: 0,
    totalConsumption: 0,
  };
  for (const t of transactions) {
    if (t.consumption >= 0) continue; // only sum consumption (negative)
    switch (t.featureUsed) {
      case "AI Course Generation":
        summary.aiCourseGeneration += Math.abs(t.consumption);
        break;
      case "AI Image Creation":
        summary.aiImageCreation += Math.abs(t.consumption);
        break;
      case "AI Text Enhancement":
        summary.aiTextEnhancement += Math.abs(t.consumption);
        break;
      case "AI Video Generation":
        summary.aiVideoGeneration += Math.abs(t.consumption);
        break;
      default:
        break;
    }
  }
  summary.totalConsumption =
    summary.aiCourseGeneration +
    summary.aiImageCreation +
    summary.aiTextEnhancement +
    summary.aiVideoGeneration;
  return summary;
}

/** Fetch transactions - replace with API call later */
export function fetchAICreditTransactions(
  dateRange: DateRange | null
): Promise<AICreditTransaction[]> {
  return Promise.resolve(
    filterByDateRange(DUMMY_TRANSACTIONS, dateRange).sort(
      (a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime()
    )
  );
}

/** Fetch consumption summary - replace with API call later */
export function fetchConsumptionSummary(
  dateRange: DateRange | null
): Promise<ConsumptionSummary> {
  const filtered = filterByDateRange(DUMMY_TRANSACTIONS, dateRange);
  return Promise.resolve(computeSummary(filtered));
}
