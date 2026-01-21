"use client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";
import logoUrl from "@/svg/SimpliAuthor_logo_updated.svg?url";
import { useRouter, useSearchParams } from "next/navigation";
import { useActivateTenant } from "@/hooks/use-activate-tenant";
import { useState, Suspense } from "react";
import { clearAllAuthCookies } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";

function VerificationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { mutateAsync: activateTenant } = useActivateTenant();

  type Status = "idle" | "loading" | "success" | "failure";
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string>("");

  const handleLogout = () => {
    clearAllAuthCookies();
  };

  const handleVerify = async () => {
    const qpOtp = searchParams.get("otp");

    if (!qpOtp) {
      setStatus("failure");
      setMessage("Verification failed. Missing verification token.");
      return;
    }

    try {
      setStatus("loading");
      handleLogout();
      const res = await activateTenant(qpOtp);

      const desc =
        typeof res === "object" && res && "message" in (res as any)
          ? String((res as any).message)
          : "Your account has been verified.";
      setMessage(desc);
      setStatus("success");
    } catch (err: any) {
      const desc = err?.message || "Verification failed";
      setMessage(desc);
      setStatus("failure");
    }
  };

  const onContinue = () => {
    router.push("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#3F51B5] bg-[url('/images/login-page-bg.png')] bg-no-repeat bg-top py-8">
      <div className="w-full max-w-md">
        <Card className="shadow-sm border-none">
          <CardHeader className="pb-2">
            <div className="flex justify-center mb-2">
              <Image
                src={logoUrl}
                alt="SimpliAuthor Logo"
                width={200}
                height={60}
                className="h-16 w-auto"
              />
            </div>
          </CardHeader>
          <CardContent className="text-center pt-2 pb-8">
            {status === "idle" && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-800">
                  Verify your account
                </h2>
                <p className="text-gray-500 text-sm">
                  Click the button below to verify your account.
                </p>
                <Button
                  onClick={handleVerify}
                  className="w-full max-w-[200px] mt-4"
                >
                  Verify Now
                </Button>
              </div>
            )}

            {status === "loading" && (
              <div className="flex flex-col items-center justify-center space-y-4 py-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <h2 className="text-lg font-medium text-gray-700">Verifying your account ...</h2>
                <p className="text-gray-500 text-sm">
                  Please wait while we verify your account.
                </p>
              </div>
            )}

            {status === "success" && (
              <div className="space-y-4 animate-in fade-in zoom-in duration-300">
                <div className="flex justify-center">
                  <CheckCircle className="h-12 w-12 text-green-500" />
                </div>
                <h2 className="text-xl font-bold text-green-600">
                  Verification Successful
                </h2>
                <p className="text-gray-500 text-sm">{message}</p>

                <div className="pt-4">
                  <p className="text-sm text-gray-600 mb-2">
                    Click here to
                  </p>
                  <Button variant="link" onClick={onContinue} className="text-primary font-semibold text-base p-0 h-auto">
                    Log in
                  </Button>
                </div>
              </div>
            )}

            {status === "failure" && (
              <div className="space-y-4 animate-in fade-in zoom-in duration-300">
                <div className="flex justify-center">
                  <AlertCircle className="h-12 w-12 text-red-500" />
                </div>
                <h2 className="text-xl font-bold text-red-500">
                  Verification failed
                </h2>
                <p className="text-gray-500 text-sm">
                  {message || "We were unable to verify your account."}
                </p>

                <div className="pt-4">
                  <p className="text-sm text-gray-600 mb-2">
                    Click here to
                  </p>
                  <Link
                    href="/login"
                    className="text-primary font-semibold hover:underline"
                  >
                    Log in
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="text-center mt-6 text-white text-opacity-80">
          <p className="text-xs">
            © Copyright {new Date().getFullYear()} SimpliAuthor |{" "}
            <Link href="/privacy" className="hover:underline hover:text-white" target="_blank">
              Privacy Policy
            </Link>{" "}
            |{" "}
            <Link href="/contact" className="hover:underline hover:text-white" target="_blank">
              Contact Us
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <VerificationContent />
    </Suspense>
  );
}
