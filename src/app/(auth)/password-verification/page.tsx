"use client";

import React from "react";
import { useSearchParams, useRouter } from "next/navigation";
import "./PasswordVerificationStatus.css";
import { AppHeader } from "@/components/course-forge/header";
import { AppFooter } from "@/components/course-forge/footer";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useValidateResetKey } from "@/hooks/use-validate-reset-key";

function PasswordVerificationForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const { mutateAsync: validateResetKey } = useValidateResetKey();

  type Status = "idle" | "loading" | "success" | "failure";
  const [status, setStatus] = React.useState<Status>("idle");
  const [message, setMessage] = React.useState<string>("");

  React.useEffect(() => {
    const qpToken = searchParams.get("token") || searchParams.get("key");

    if (!qpToken) {
      setStatus("failure");
      setMessage("Password reset verification failed. Missing token.");
      return;
    }

    let isActive = true;
    (async () => {
      try {
        setStatus("loading");
        const res = await validateResetKey({ key: qpToken });
        if (!isActive) return;
        const desc =
          typeof res === "object" && res && "message" in (res as any)
            ? String((res as any).message)
            : "Your password reset token has been verified.";
        setMessage(desc);
        setStatus("success");
      } catch (err: any) {
        if (!isActive) return;
        const desc = err?.message || "Password reset verification failed";
        setMessage(desc);
        setStatus("failure");
        // const lower = String(desc).toLowerCase();
        // if (lower.includes('already been used') || lower.includes('expired')) {
        //   router.replace(`/password?reason=${encodeURIComponent(desc)}`);
        //   return;
        // }
        toast({ title: "Error", description: desc, variant: "destructive" });
      }
    })();

    return () => {
      isActive = false;
    };
  }, [searchParams, toast, validateResetKey, router]);

  function onContinue() {
    const qpToken = searchParams.get("token") || searchParams.get("key") || "";
    router.push(`/password-update?token=${qpToken}`);
  }

  return (
    <div className="password-verification-status-container">
      <div className="status-card">
        <div className="status-content" style={{ textAlign: "center" }}>
          {status === "loading" && (
            <>
              <h2 className="status-title">Verifying your reset token…</h2>
              <p className="status-message">
                Please wait while we verify your password reset request.
              </p>
            </>
          )}

          {status === "success" && (
            <>
              <div className="success-icon-container">
                <div className="check-icon-wrapper">
                  <span className="check-icon">✓</span>
                </div>
              </div>
              <h2 className="status-title success-title">
                Token verified successfully
              </h2>
              <p className="status-message">{message}</p>
              <button className="continue-button" onClick={onContinue}>
                Continue to Reset Password
              </button>
            </>
          )}

          {status === "failure" && (
            <>
              <div className="fail-icon-container">
                <div className="warning-icon-wrapper">!</div>
              </div>
              <h2 className="status-title fail-title">Verification failed</h2>
              <p className="status-message">
                {message ||
                  "We were unable to verify your password reset request."}
              </p>
              <div className="justify-center mt-4">
                <p className="text-sm text-muted-foreground">
                  Click here to{" "}
                  <Link
                    href="/password"
                    className="font-semibold text-primary hover:underline"
                  >
                    Request a new password reset
                  </Link>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PasswordVerificationPage() {
  return (
    <>
      <AppHeader />
      <React.Suspense
        fallback={
          <div className="password-verification-status-container">
            <div className="status-card">
              <div className="status-content">Loading…</div>
            </div>
          </div>
        }
      >
        <PasswordVerificationForm />
      </React.Suspense>
      <AppFooter />
    </>
  );
}
