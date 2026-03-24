"use client";

import { apiPost } from "@/lib/api-client";

export interface PaymentSuccessResponse {
  success: boolean;
  status?: number;
  message?: string;
  data?: unknown;
}

/**
 * Verifies payment success for a given checkout session.
 * Backend expects `session_id` as a query string parameter.
 */
export async function paymentSuccess(
  sessionId: string,
): Promise<PaymentSuccessResponse> {
  return await apiPost<PaymentSuccessResponse>(
    `/payment/success?session_id=${encodeURIComponent(sessionId)}`,
    null,
  );
}

