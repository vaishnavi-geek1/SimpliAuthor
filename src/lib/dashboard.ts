
import { apiGet } from "./api-client";
import { DashboardSummaryResponse } from "@/types/dashboard";

export async function getDashboardSummary(): Promise<DashboardSummaryResponse> {
    return apiGet<DashboardSummaryResponse>("/dashboard/summary");
}
