"use client";

import { useQuery } from "@tanstack/react-query";
import { getDashboardSummary } from "@/lib/dashboard";
import { DashboardSummaryResponse } from "@/types/dashboard";

export function useDashboardSummary() {
  return useQuery<DashboardSummaryResponse>({
    queryKey: ["dashboard", "summary"],
    queryFn: () => getDashboardSummary(),
  });
}
