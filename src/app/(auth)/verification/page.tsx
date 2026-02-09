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
import {
  Loader2,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
} from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const passwordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Must be at least 8 characters")
      .max(20, "Must be at most 20 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[a-z]/, "Must contain at least one lowercase letter")
      .regex(/[0-9]/, "Must contain at least one number")
      .regex(/[^A-Za-z0-9]/, "Must contain at least one special character"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

function VerificationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { mutateAsync: activateTenant } = useActivateTenant();

  type Status = "idle" | "verifying" | "success" | "failure";
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });

  const handleLogout = () => {
    clearAllAuthCookies();
  };

  const handleVerifyClick = () => {
    setIsModalOpen(true);
  };

  const onSubmit = async (values: PasswordFormValues) => {
    const qpOtp = searchParams.get("otp");

    if (!qpOtp) {
      setIsModalOpen(false);
      setStatus("failure");
      setMessage("Verification failed. Missing verification token.");
      return;
    }

    try {
      // Close modal immediately and show loading on main card? Or keep modal open?
      // Better to check API response inside modal flow, but user asked for "after verify... show modal... on save call api".
      // Assuming modal is for INPUT, actual verification happens upon save.

      handleLogout();
      // Set status to verifying to show loading state in background or modal?
      // For now, let's keep modal logic simple: submitting invalidates form state.

      const res = await activateTenant(qpOtp);

      const desc =
        typeof res === "object" && res && "message" in (res as any)
          ? String((res as any).message)
          : "Your account has been verified.";
      setMessage(desc);
      setStatus("success");
      setIsModalOpen(false);
    } catch (err: any) {
      console.error(err);
      const desc = err?.message || "Verification failed";
      // If failure, we might want to keep modal open to retry?
      // But if OTP is invalid, retrying password won't help.
      // If password policy failed on server (unlikely given client validation), maybe retry.
      // For now, fail the whole flow.
      setMessage(desc);
      setStatus("failure");
      setIsModalOpen(false);
    }
  };

  const onContinue = () => {
    router.push("/login");
  };

  const passwordValue = form.watch("password") || "";
  const hasInput = passwordValue.length > 0;

  const passwordRules = [
    { label: "8-20 characters", test: (v: string) => v.length >= 8 && v.length <= 20 },
    { label: "One uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
    { label: "One lowercase letter", test: (v: string) => /[a-z]/.test(v) },
    { label: "One number", test: (v: string) => /[0-9]/.test(v) },
    { label: "One special character", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
  ];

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
          <CardContent className="pt-2 pb-8 text-center">
            {status === "idle" && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-800">
                  Verify your account
                </h2>
                <p className="text-gray-500 text-sm">
                  Click the button below to verify your account.
                </p>
                <Button
                  onClick={handleVerifyClick}
                  className="w-full max-w-[200px] mt-4"
                >
                  Verify Now
                </Button>
              </div>
            )}

            {/* Success State */}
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
                  <p className="text-sm text-gray-600 mb-2">Click here to</p>
                  <Button
                    variant="link"
                    onClick={onContinue}
                    className="text-primary font-semibold text-base p-0 h-auto"
                  >
                    Log in
                  </Button>
                </div>
              </div>
            )}

            {/* Failure State */}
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
                  <p className="text-sm text-gray-600 mb-2">Click here to</p>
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

        {/* Password Creation Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Set your password</DialogTitle>
              <DialogDescription>
                To complete verification, please create a secure password for your account.
              </DialogDescription>
            </DialogHeader>
            <div className="py-2">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input
                              {...field}
                              type={showPassword ? "text" : "password"}
                              className="pl-9 pr-10"
                              placeholder="Create a password"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                            >
                              {showPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                        {/* Password Rules Indicators */}
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          {passwordRules.map((rule, idx) => {
                            const passed = hasInput && rule.test(passwordValue);
                            return (
                              <div
                                key={idx}
                                className={`flex items-center text-xs ${passed ? "text-green-600" : "text-gray-500"
                                  }`}
                              >
                                <div
                                  className={`w-1.5 h-1.5 rounded-full mr-1.5 ${passed ? "bg-green-600" : "bg-gray-300"
                                    }`}
                                />
                                {rule.label}
                              </div>
                            );
                          })}
                        </div>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Confirm Password</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input
                              {...field}
                              type={showConfirmPassword ? "text" : "password"}
                              className="pl-9 pr-10"
                              placeholder="Confirm your password"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setShowConfirmPassword(!showConfirmPassword)
                              }
                              className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                            >
                              {showConfirmPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full mt-4"
                    disabled={
                      !form.formState.isValid || form.formState.isSubmitting
                    }
                  >
                    {form.formState.isSubmitting
                      ? "Verifying..."
                      : "Set Password & Verify"}
                  </Button>
                </form>
              </Form>
            </div>
          </DialogContent>
        </Dialog>

        <div className="text-center mt-6 text-white text-opacity-80">
          <p className="text-xs">
            © Copyright {new Date().getFullYear()} SimpliAuthor |{" "}
            <Link
              href="/privacy"
              className="hover:underline hover:text-white"
              target="_blank"
            >
              Privacy Policy
            </Link>{" "}
            |{" "}
            <Link
              href="/contact"
              className="hover:underline hover:text-white"
              target="_blank"
            >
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
