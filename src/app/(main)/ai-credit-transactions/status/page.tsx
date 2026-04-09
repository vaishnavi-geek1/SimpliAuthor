"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { paymentSuccess } from "../api/payment";

function PaymentStatusContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session_id") ?? "";

  const [status, setStatus] = useState<"loading" | "success" | "failed">("loading");
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    if (!sessionId) {
      setStatus("failed");
      setMessage("");
      return;
    }

    // Prevent duplicate calls in React Strict Mode and re-mounts.
    const cacheKey = `payment-success:${sessionId}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as {
          status: "success" | "failed";
          message: string;
        };
        setStatus(parsed.status);
        setMessage(parsed.message);
        return;
      } catch {
        // ignore cache parse issues and continue with API call
      }
    }

    const verifyPayment = async () => {
      setStatus("loading");
      setMessage("");

      try {
        const res = await paymentSuccess(sessionId);
        const nextMessage = res.message ?? "Your payment was processed successfully.";
        setStatus("success");
        setMessage(nextMessage);

        sessionStorage.setItem(
          cacheKey,
          JSON.stringify({ status: "success", message: nextMessage }),
        );
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Your payment could not be processed. Please try again.";

        setStatus("failed");
        setMessage(msg);

        sessionStorage.setItem(cacheKey, JSON.stringify({ status: "failed", message: msg }));
      }
    };

    void verifyPayment();
  }, [sessionId]);

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Verifying payment status...</p>
      </div>
    );
  }

  const isSuccess = status === "success";

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh]">
      <Card className="max-w-md w-full text-center border-0 shadow-none sm:border sm:shadow-sm">
        <CardHeader className="flex flex-col items-center space-y-4 pb-2 pt-8">
          {isSuccess ? (
            <div className="h-16 w-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
          ) : (
            <div className="h-16 w-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
              <XCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
            </div>
          )}
          <CardTitle className="text-2xl font-bold">
            {isSuccess ? "Payment Successful" : "Payment Failed"}
          </CardTitle>
          {message && (
            <CardDescription className="text-base text-muted-foreground mt-2">
              {message}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="mt-6 flex justify-center gap-3 pb-8">
          <Button variant="outline" onClick={() => router.push("/ai-credit-transactions")}>
            Back to AI Credit Transactions
          </Button>
          {isSuccess && (
            <Button onClick={() => router.push("/billing")}>
              View Billing
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentStatusPage() {
  return (
    <div className="container-fluid mx-auto p-4 md:p-8">
      <Suspense fallback={
        <div className="flex justify-center items-center min-h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }>
        <PaymentStatusContent />
      </Suspense>
    </div>
  );
}
