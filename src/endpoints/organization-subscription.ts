import { apiGet } from "@/lib/api-client";

export interface OrgSubscriptionRaw {
  planName?: string;
  name?: string;
  displayName?: string;
  isFreePlan?: boolean;
  planType?: string;
  billingType?: string;
  nextBillingDate?: string | null;
  renewalDate?: string | null;
  expiryDate?: string | null;
  canUpgrade?: boolean;
  allowUpgrade?: boolean;
  canChangePlan?: boolean;
}

export interface OrgSubscriptionResponse {
  success?: boolean;
  status?: number;
  data?: OrgSubscriptionRaw;
  message?: string;
}

export interface NormalizedOrgSubscription {
  planName: string;
  isFree: boolean;
  nextRenewalDate: string | null;
  canUpgrade: boolean;
}

export async function fetchOrgSubscription(): Promise<NormalizedOrgSubscription> {
  const res = await apiGet<OrgSubscriptionResponse>("/organization-admin/subscription");
  const raw: OrgSubscriptionRaw | undefined = res?.data;

  const planName =
    (raw?.planName ||
      raw?.displayName ||
      raw?.name ||
      "Unknown plan") ?? "Unknown plan";

  const planType = String(raw?.planType ?? raw?.billingType ?? "").toLowerCase();
  const isFree =
    raw?.isFreePlan === true ||
    planType === "free" ||
    planName.toLowerCase().includes("free");

  const rawDate =
    raw?.nextBillingDate ?? raw?.renewalDate ?? raw?.expiryDate ?? null;

  const canUpgrade = Boolean(
    raw?.canUpgrade ?? raw?.allowUpgrade ?? raw?.canChangePlan ?? true,
  );

  return {
    planName,
    isFree,
    nextRenewalDate: rawDate || null,
    canUpgrade,
  };
}

