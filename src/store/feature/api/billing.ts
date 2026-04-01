import { apiGet, apiPut, apiPost, API_BASE_URL } from "@/lib/api-client";
import { getAuthTokenCookie } from "@/lib/auth";

// ----------------------------
// Billing contact
// ----------------------------

export interface BillingContact {
  fullName: string;
  email: string;
  phone?: string;
  alertEmails: string[];
}

export interface BillingContactPayload extends BillingContact { }

export interface BillingContactResponse {
  success: boolean;
  data: {
    fullName: string;
    email: string;
    phone?: string | null;
    // Fixed alert email slots from backend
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

export async function fetchBillingContact(): Promise<BillingContact> {
  const res = await apiGet<BillingContactResponse>(BILLING_CONTACT_PATH);

  const raw = res.data;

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

  return {
    fullName: raw?.fullName ?? "",
    email: raw?.email ?? "",
    phone: raw?.phone ?? "",
    alertEmails: uniqueAlerts,
  };
}

export async function updateBillingContact(
  payload: BillingContactPayload,
): Promise<BillingContactResponse> {
  const cleanedAlerts = (payload.alertEmails || [])
    .map((e) => e.trim())
    .filter(Boolean);

  const body: BillingContactPayload = {
    fullName: payload.fullName.trim(),
    email: payload.email.trim(),
    phone: payload.phone?.trim() || "",
    alertEmails: cleanedAlerts.slice(0, 5),
  };

  const res = await apiPut<BillingContactResponse>(BILLING_CONTACT_PATH, body as any);

  return res;
}

// ----------------------------
// Subscription
// ----------------------------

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
  const res = await apiGet<OrgSubscriptionResponse>(
    "/organization-admin/subscription",
  );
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
    raw?.canUpgrade ?? raw?.allowUpgrade ?? raw?.canChangePlan ?? false,
  );

  return {
    planName,
    isFree,
    nextRenewalDate: rawDate || null,
    canUpgrade,
  };
}

// ----------------------------
// Invoices
// ----------------------------

export interface OrgInvoiceRaw {
  id?: string;
  invoiceId?: string;
  number?: string;
  invoiceNumber?: string;
  code?: string;
  date?: string;
  invoiceDate?: string;
  createdAt?: string;
  amount?: number | string;
  totalAmount?: number | string;
  total?: number | string;
  status?: string;
  items?: Array<{
    description?: string;
    amount?: number | string;
    quantity?: number;
    unitPrice?: number | string;
  }>;
  subTotal?: number | string;
  subtotal?: number | string;
  tax?: number | string;
}

export interface OrgInvoicesResponse {
  success?: boolean;
  status?: number;
  data?: {
    invoices?: OrgInvoiceRaw[];
    count?: number;
    totalElements?: number;
    totalPages?: number;
    currentPage?: number;
  };
  count?: number;
  message?: string;
}

export interface NormalizedInvoiceBillingDetails {
  address?: string | null;
  name?: string | null;
  orgName?: string | null;
  email?: string | null;
  phone?: string | null;
}

export interface NormalizedInvoice {
  id: string;
  number: string;
  date: string;
  amount: string;
  status: string;
  /**
   * A single-line summary value (typically an email) derived from billingDetails.
   * Used in existing UIs that expect a string.
   */
  billingDetails?: string | null;
  /**
   * Structured billing details object from the API when available.
   * Used by the invoice preview page to show name, address, phone, etc.
   */
  billingDetailsFull?: NormalizedInvoiceBillingDetails | null;
  items?: Array<{
    description: string;
    quantity: number;
    unitPrice: string;
    total: string;
  }>;
  subtotal?: string;
  tax?: string;
}

export interface FetchInvoicesParams {
  fromDate?: string | null;
  toDate?: string | null;
  page?: number;
  size?: number;
}

export async function fetchOrgInvoices(
  params: FetchInvoicesParams,
): Promise<{ items: NormalizedInvoice[]; total: number }> {
  const search = new URLSearchParams();
  if (params.fromDate) search.set("fromDate", params.fromDate);
  if (params.toDate) search.set("toDate", params.toDate);
  if (typeof params.page === "number") search.set("page", String(params.page));
  if (typeof params.size === "number") search.set("size", String(params.size));

  const path =
    "/organization-admin/invoices" +
    (Array.from(search.keys()).length ? `?${search.toString()}` : "");

  const res = await apiGet<OrgInvoicesResponse>(path);

  const rawData = res?.data;
  const rawItems: OrgInvoiceRaw[] = Array.isArray(rawData?.invoices)
    ? rawData!.invoices!
    : [];

  const total: number =
    typeof rawData?.totalElements === "number"
      ? rawData.totalElements
      : typeof rawData?.count === "number"
        ? rawData.count
        : rawItems.length;

  const items: NormalizedInvoice[] = rawItems.map((inv, index) => {
    const id =
      (inv.id ??
        inv.invoiceId ??
        inv.number ??
        inv.invoiceNumber ??
        inv.code ??
        String(index)) ?? String(index);

    const number =
      inv.number ?? inv.invoiceNumber ?? inv.code ?? `INV-${index + 1}`;

    const date =
      inv.date ?? inv.invoiceDate ?? inv.createdAt ?? new Date().toISOString();

    const rawAmount = inv.amount ?? inv.totalAmount ?? inv.total ?? 0;
    const amountNumber =
      typeof rawAmount === "string" ? Number(rawAmount) : Number(rawAmount);
    const amount =
      !Number.isNaN(amountNumber) && Number.isFinite(amountNumber)
        ? `$${amountNumber.toFixed(2)}`
        : String(rawAmount);

    const status = (inv.status ?? "PAID").toString().toLowerCase();

    const billingDetailsRaw = (inv as any)?.billingDetails;
    const billingDetailsValue =
      typeof billingDetailsRaw === "string"
        ? billingDetailsRaw
        : billingDetailsRaw && typeof billingDetailsRaw === "object"
          ? String(
            (billingDetailsRaw as { email?: unknown }).email ?? "",
          ) || null
          : null;

    const billingDetailsFull: NormalizedInvoiceBillingDetails | null =
      billingDetailsRaw && typeof billingDetailsRaw === "object"
        ? {
          address: String(
            (billingDetailsRaw as { address?: unknown }).address ?? "",
          ) || null,
          name:
            String(
              (billingDetailsRaw as { name?: unknown }).name ?? "",
            ) || null,
          orgName:
            String(
              (billingDetailsRaw as { orgName?: unknown }).orgName ?? "",
            ) || null,
          email:
            String(
              (billingDetailsRaw as { email?: unknown }).email ?? "",
            ) || null,
          phone:
            String(
              (billingDetailsRaw as { phone?: unknown }).phone ?? "",
            ) || null,
        }
        : null;

    return {
      id,
      number,
      date,
      amount,
      status,
      billingDetails: billingDetailsValue,
      billingDetailsFull,
    };
  });

  return { items, total };
}

export async function fetchOrgInvoiceById(
  invoiceId: string,
): Promise<NormalizedInvoice> {
  const res = await apiGet<OrgInvoiceRaw | { data?: OrgInvoiceRaw }>(
    `/organization-admin/invoices/${encodeURIComponent(invoiceId)}`,
  );
  // eslint-disable-next-line no-console
  // console.log("Invoice preview full API response:", res);
  const raw: OrgInvoiceRaw =
    (res as any)?.data && typeof (res as any).data === "object"
      ? ((res as any).data as OrgInvoiceRaw)
      : (res as OrgInvoiceRaw);

  const number =
    raw.number ?? raw.invoiceNumber ?? raw.code ?? `INV-${invoiceId}`;
  const date =
    raw.date ?? raw.invoiceDate ?? raw.createdAt ?? new Date().toISOString();
  const rawAmount = raw.amount ?? raw.totalAmount ?? raw.total ?? 0;
  const amountNumber =
    typeof rawAmount === "string" ? Number(rawAmount) : Number(rawAmount);
  const amount =
    !Number.isNaN(amountNumber) && Number.isFinite(amountNumber)
      ? `$${amountNumber.toFixed(2)}`
      : String(rawAmount);
  const status = (raw.status ?? "PAID").toString().toLowerCase();

  const billingDetailsRaw = (raw as any)?.billingDetails;
  const billingDetails =
    typeof billingDetailsRaw === "string"
      ? billingDetailsRaw
      : billingDetailsRaw && typeof billingDetailsRaw === "object"
        ? String(
          (billingDetailsRaw as { email?: unknown }).email ?? "",
        ) || null
        : null;

  const billingDetailsFull: NormalizedInvoiceBillingDetails | null =
    billingDetailsRaw && typeof billingDetailsRaw === "object"
      ? {
        address: String(
          (billingDetailsRaw as { address?: unknown }).address ?? "",
        ) || null,
        name:
          String(
            (billingDetailsRaw as { name?: unknown }).name ?? "",
          ) || null,
        orgName:
          String(
            (billingDetailsRaw as { orgName?: unknown }).orgName ?? "",
          ) || null,
        email:
          String(
            (billingDetailsRaw as { email?: unknown }).email ?? "",
          ) || null,
        phone:
          String(
            (billingDetailsRaw as { phone?: unknown }).phone ?? "",
          ) || null,
      }
      : null;

  const formatMoney = (value: unknown, fallback: string = "$0.00") => {
    const amountValue =
      typeof value === "string" ? Number(value) : Number(value ?? NaN);
    return !Number.isNaN(amountValue) && Number.isFinite(amountValue)
      ? `$${amountValue.toFixed(2)}`
      : fallback;
  };

  const rawItems = Array.isArray((raw as any)?.items) ? (raw as any).items : [];
  const items = rawItems.map((item: any) => {
    const quantity =
      typeof item?.quantity === "number" && item.quantity > 0 ? item.quantity : 1;
    const itemAmount =
      item?.amount ?? item?.unitPrice ?? rawAmount ?? 0;
    const unitPrice = formatMoney(itemAmount, amount);
    const total = formatMoney(
      (typeof itemAmount === "string" ? Number(itemAmount) : Number(itemAmount ?? 0)) * quantity,
      unitPrice,
    );

    return {
      description: String(item?.description ?? "Invoice item"),
      quantity,
      unitPrice,
      total,
    };
  });

  const subtotal = formatMoney((raw as any)?.subTotal ?? (raw as any)?.subtotal ?? rawAmount, amount);
  const tax = formatMoney((raw as any)?.tax ?? 0, "$0.00");

  return {
    id: raw.id ?? invoiceId,
    number,
    date,
    amount,
    status,
    billingDetails,
    billingDetailsFull,
    items,
    subtotal,
    tax,
  };
}

export async function downloadInvoice(invoiceId: string): Promise<void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(
    `${API_BASE_URL}/api/organization-admin/invoices/download/${encodeURIComponent(
      invoiceId,
    )}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Download failed (${res.status})`);
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);

  const contentDisposition = res.headers.get("Content-Disposition");
  let filename: string | undefined;
  if (contentDisposition) {
    const match = contentDisposition.match(/filename="?(.+)"?/i);
    if (match) {
      filename = match[1];
    }
  }

  const link = document.createElement("a");
  link.href = url;
  link.download = filename || "invoice.pdf";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Opens the invoice PDF in a new window and triggers the print dialog
 * so the user can print the actual PDF (not the HTML page).
 */
export async function openInvoicePdfForPrint(invoiceId: string): Promise<void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(
    `${API_BASE_URL}/api/organization-admin/invoices/download/${encodeURIComponent(
      invoiceId,
    )}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Failed to load PDF (${res.status})`);
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const printWindow = window.open(url, "_blank", "noopener,noreferrer");

  if (!printWindow) {
    URL.revokeObjectURL(url);
    throw new Error("Pop-up blocked. Please allow pop-ups to print the invoice.");
  }

  printWindow.onload = () => {
    try {
      printWindow.print();
    } finally {
      // Revoke after a delay so the opened window can render the PDF
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  };

  // Fallback: trigger print after PDF has had time to load
  setTimeout(() => {
    try {
      if (!printWindow.closed) {
        printWindow.print();
      }
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }, 800);
}

// ----------------------------
// Payment
// ----------------------------

export interface CreatePaymentSessionPayload {
  amount: number;
  currency: string;
  productName: string;
}

export interface CreatePaymentSessionResponse {
  success: boolean;
  status: number;
  message: string;
  data: {
    url: string;
  };
  timestamp: string;
}

export async function createPaymentSession(
  payload: CreatePaymentSessionPayload,
): Promise<CreatePaymentSessionResponse> {
  return await apiPost<CreatePaymentSessionResponse>(
    "/payment/create-session",
    payload as any,
  );
}

