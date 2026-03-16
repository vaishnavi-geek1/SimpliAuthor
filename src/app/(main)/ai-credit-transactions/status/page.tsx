"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

function PaymentStatusContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const urlStatus = searchParams.get("status");

  const [status, setStatus] = useState<"loading" | "success" | "failed">("loading");
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    // Dummy delay to simulate processing so the user sees a loading state
    const verifyPayment = () => {
      if (urlStatus === "success") {
        setStatus("success");
        setMessage("Your payment was processed successfully.");
      } else if (urlStatus === "fail" || urlStatus === "failed") {
        setStatus("failed");
        setMessage("Your payment could not be processed. Please try again.");
      } else {
        setStatus("failed");
        setMessage("Invalid or missing payment status information.");
      }
    };

    const timer = setTimeout(verifyPayment, 1000);
    return () => clearTimeout(timer);
  }, [urlStatus]);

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
          <CardDescription className="text-base text-muted-foreground mt-2">
            {message}
          </CardDescription>
        </CardHeader>
        <CardContent className="mt-6 flex justify-center gap-3 pb-8">
          <Button variant="outline" onClick={() => router.push("/ai-credit-transactions")}>
            Back to AI Credit Transactions
          </Button>
          {isSuccess ? (
            <Button onClick={() => router.push("/billing")}>
              View Billing
            </Button>
          ) : (
            <Button onClick={() => router.push("/ai-credit-transactions")}>
              Try Again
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
