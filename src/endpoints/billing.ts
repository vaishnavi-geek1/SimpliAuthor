import { apiGet, apiPut } from "@/lib/api-client";

export interface BillingContactPayload {
  fullName: string;
  email: string;
  phone?: string;
  alertEmails: string[];
}

export interface BillingContactResponse {
  success: boolean;
  data: {
    fullName: string;
    email: string;
    phone?: string | null;
    // New API fields: fixed alert email slots from backend
    email1?: string | null;
    email2?: string | null;
    email3?: string | null;
    email4?: string | null;
    email5?: string | null;
    // Optional future-proof array field
    alertEmails?: string[] | null;
  } | null;
  message?: string;
}

const BILLING_CONTACT_PATH = "/organization-admin/billing-contact";

export async function fetchBillingContact() {
  const res = await apiGet<BillingContactResponse>(BILLING_CONTACT_PATH);

  const raw = res.data;

  // Normalize alert emails from either array or individual email1...email5 fields
  const fromArray = Array.isArray(raw?.alertEmails) ? raw!.alertEmails! : [];
  const fromSlots = [
    raw?.email1,
    raw?.email2,
    raw?.email3,
    raw?.email4,
    raw?.email5,
  ].filter((e): e is string => typeof e === "string" && e.trim().length > 0);

  const combined = [...fromArray, ...fromSlots];
  const uniqueAlerts = Array.from(new Set(combined)).slice(0, 5);

  const normalized = {
    fullName: raw?.fullName ?? "",
    email: raw?.email ?? "",
    phone: raw?.phone ?? "",
    alertEmails: uniqueAlerts,
  };

  // For now just log in a shape that matches the requirements
  // (viewing primary contact and up to 5 alert emails, safe defaults when missing)
  // eslint-disable-next-line no-console
  console.log("Billing contact (normalized):", normalized);

  return normalized;
}

export async function updateBillingContact(payload: BillingContactPayload) {
  const cleanedAlerts = (payload.alertEmails || [])
    .map((e) => e.trim())
    .filter(Boolean);

  const [email1, email2, email3, email4, email5] = cleanedAlerts;

  const body = {
    fullName: payload.fullName.trim(),
    email: payload.email.trim(),
    phone: payload.phone?.trim() || "",
    email1: email1 ?? null,
    email2: email2 ?? null,
    email3: email3 ?? null,
    email4: email4 ?? null,
    email5: email5 ?? null,
  };

  const res = await apiPut<BillingContactResponse>(BILLING_CONTACT_PATH, body);

  // Log what was sent and what came back so we can verify behaviour
  // eslint-disable-next-line no-console
  console.log("Billing contact update request:", body);
  // eslint-disable-next-line no-console
  console.log("Billing contact update response:", res);

  return res;
}

