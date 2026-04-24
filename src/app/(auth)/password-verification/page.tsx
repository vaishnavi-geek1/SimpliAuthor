"use client";

import React from "react";
import { useSearchParams, useRouter } from "next/navigation";
import "./PasswordVerificationStatus.css";
import { AppHeader } from "@/components/layouts/header";
import { AppFooter } from "@/components/layouts/footer";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useValidateResetKey } from "@/features/auth/api/use-validate-reset-key";
import { Button } from "@/components/ui/button";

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
        // If API says the key was already used but has not expired yet, treat it as valid
        const apiData = err?.data as any;
        const payload = apiData && typeof apiData === 'object' ? apiData.data : undefined;
        const alreadyUsed = payload && typeof payload === 'object' ? Boolean(payload.alreadyUsed) : false;
        const isPasswordUpdated = payload && typeof payload === 'object' ? Boolean(payload.isPasswordUpdated) : false;
        const expiresAtStr = payload && typeof payload === 'object' ? payload.expiresAt : undefined;
        const expiresAt = expiresAtStr ? new Date(expiresAtStr) : undefined;
        const now = new Date();
        if (isPasswordUpdated) {
          router.replace('/password');
          return;
        }
        if (alreadyUsed && expiresAt && expiresAt > now) {
          const msg = (payload.message as string) || err?.message || "Your password reset token is valid.";
          setMessage(msg);
          setStatus("success");
          return;
        }

        const desc = err?.message || "Password reset verification failed";
        setMessage(desc);
        setStatus("failure");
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
              {/* Success message intentionally hidden per requirements */}
              <Button variant={"secondary"} className="continue-button" onClick={onContinue}>
                Continue to Reset Password
              </Button>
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
