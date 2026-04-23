"use client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";
import logoUrl from "@/svg/SimpliAuthor_logo_updated.svg?url";
import { useRouter, useSearchParams } from "next/navigation";
import { useActivateTenant, useValidateActivationKey } from "@/features/admin/api/use-activate-tenant";
import { useState, Suspense, useEffect } from "react";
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
  const { mutateAsync: validateKey } = useValidateActivationKey();

  const [status, setStatus] = useState<string>("idle");
  const [message, setMessage] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [verificationSuccess, setVerificationSuccess] = useState(false);

  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });

  useEffect(() => {
    const otp = searchParams.get("otp");
    // If otp is present, ask user to click Verify Me
    if (otp) {
      setStatus("readyToVerify");
      return;
    }

    // fallback for other flows (e.g. key in url directly)
    const key = searchParams.get("key");
    if (key) {
      handleValidateKey(key);
    }
  }, [searchParams]);

  const handleValidateKey = async (key: string) => {
    setStatus("verifying");
    try {
      const res = await validateKey(key);
      if (res?.success) {
        setVerificationSuccess(true);
        setStatus("settingPassword");
      } else {
        setStatus("failure");
        setMessage(res?.message || "Verification failed.");
      }
    } catch (err: any) {
      console.error(err);
      setStatus("failure");
      setMessage(err?.message || "An error occurred during verification.");
    }
  };

  const handleActivate = async (otp: string) => {
    setStatus("verifying");
    try {
      const res = await activateTenant({ otp });
      if (res?.success) {
        setVerificationSuccess(true);
        setStatus("settingPassword");
      } else {
        setStatus("failure");
        setMessage(res?.message || "Verification failed.");
      }
    } catch (err: any) {
      console.error(err);
      setStatus("failure");
      setMessage(err?.message || "An error occurred during verification.");
    }
  };

  const handleVerifyMe = () => {
    const otp = searchParams.get("otp");
    if (otp) {
      handleActivate(otp);
    }
  };

  const handleContinueToSetPassword = () => {
    setStatus("settingPassword");
  };

  const onSubmit = async (values: PasswordFormValues) => {
    let email = searchParams.get("email");
    if (!email) {
      form.setError("root", { message: "Email not found in URL." });
      return;
    }

    // Fix for Gmail style aliases (e.g. user+alias@gmail.com)
    // URL decoding might convert '+' to ' ' if not properly encoded in the link.
    // Since emails cannot contain spaces, we can safely replace them with '+'.
    email = email.replace(/ /g, "+");

    try {
      const { setPassword } = await import("@/lib/auth-api");
      await setPassword({ email, password: values.password });

      setStatus("success");
      setMessage("Your password has been set successfully.");
    } catch (err: any) {
      console.error(err);
      const desc = err?.message || "Failed to set password. Please try again.";
      form.setError("root", { message: desc });
    }
  };

  const onContinueToLogin = () => {
    router.push("/login");
  };

  const passwordValue = form.watch("password") || "";
  const hasInput = passwordValue.length > 0;

  const passwordRules = [
    { label: "8-20 characters", test: (v: string) => v.length >= 8 && v.length <= 20 },
    { label: "At least one uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
    { label: "At least one lowercase letter", test: (v: string) => /[a-z]/.test(v) },
    { label: "At least one number", test: (v: string) => /[0-9]/.test(v) },
    { label: "At least one special character", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
  ];

  const strength = (() => {
    if (!passwordValue) return { label: '', textClass: '', baseColor: 'transparent', widthClass: 'w-0' } as const;
    const passed = passwordRules.reduce((acc, r) => acc + (r.test(passwordValue) ? 1 : 0), 0);
    if (passed >= 5) return { label: 'Strong', textClass: 'text-green-600', baseColor: '#16a34a', widthClass: 'w-full' } as const;
    if (passed >= 3) return { label: 'Medium', textClass: 'text-yellow-600', baseColor: '#f59e0b', widthClass: 'w-2/3' } as const;
    if (passed >= 1) return { label: 'Weak', textClass: 'text-orange-600', baseColor: '#f97316', widthClass: 'w-1/2' } as const;
    return { label: 'Weak', textClass: 'text-red-600', baseColor: '#ef4444', widthClass: 'w-1/3' } as const;
  })();

  const isSettingPassword = status === "settingPassword";

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#3F51B5] bg-[url('/images/login-page-bg.png')] bg-no-repeat bg-top py-8 px-4">
      <div className={`w-full transition-all duration-500 ease-in-out ${isSettingPassword ? 'max-w-4xl' : 'max-w-md'}`}>
        <Card className="shadow-sm border-none overflow-hidden">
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
          <CardContent className="pt-2 pb-8">

            {status === "readyToVerify" && (
              <div className="space-y-4 animate-in fade-in zoom-in duration-300 text-center">
                <div className="flex justify-center">
                  <CheckCircle className="h-12 w-12 text-primary" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Verify Account</h2>
                <p className="text-gray-500 text-sm">Please click below to verify your account.</p>
                <Button
                  onClick={handleVerifyMe}
                  className="w-full mt-4"
                >
                  Verify Me
                </Button>
              </div>
            )}

            {status === "verifying" && (
              <div className="space-y-4 text-center">
                <div className="flex justify-center">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                </div>
                <h2 className="text-xl font-semibold text-gray-800">Verifying...</h2>
                <p className="text-gray-500 text-sm">Please wait while we verify your email link.</p>
              </div>
            )}

            {/* Step 1 Success: Email Verified */}
            {status === "verified" && (
              <div className="space-y-4 animate-in fade-in zoom-in duration-300 text-center">
                <div className="flex justify-center">
                  <CheckCircle className="h-12 w-12 text-green-500" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  Email verified successfully
                </h2>
                {/* <p className="text-gray-500 text-sm">{message}</p> */}
                <Button
                  onClick={handleContinueToSetPassword}
                  className="w-full mt-4 bg-green-600 hover:bg-green-700"
                >
                  Continue to Set Password
                </Button>
              </div>
            )}

            {/* Step 2: Set Password Form */}
            {status === "settingPassword" && (
              <div className="text-left space-y-6 animate-in fade-in duration-500">
                {verificationSuccess && (
                  <div className="rounded-md bg-green-50 p-4 mb-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <CheckCircle className="h-5 w-5 text-green-400" aria-hidden="true" />
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-green-800">Email verified successfully</h3>
                        <div className="mt-2 text-sm text-green-700">
                          <p>Please set your password to complete the account setup.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <h2 className="text-xl font-bold text-gray-900">Set Password</h2>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Left Column: Inputs */}
                      <div className="space-y-4 order-1">
                        <FormField
                          control={form.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="required">Enter Password</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                  <Input
                                    {...field}
                                    type={showPassword ? "text" : "password"}
                                    className="pl-9 pr-10"
                                    placeholder="Enter New Password"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                                  >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                  </button>
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="confirmPassword"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="required">Confirm Password</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                  <Input
                                    {...field}
                                    type={showConfirmPassword ? "text" : "password"}
                                    className="pl-9 pr-10"
                                    placeholder="Confirm New Password"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                                  >
                                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                  </button>
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Password Indicator Bar */}
                        <div className="mt-4">
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span className="text-gray-700">Password Indicator</span>
                            <span className={`font-semibold ${strength.textClass}`}>{strength.label}</span>
                          </div>
                          <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${strength.widthClass} rounded-full`}
                              style={{
                                backgroundColor: strength.baseColor,
                                transition: 'width 300ms ease, background-color 300ms ease',
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Right Column: Requirements */}
                      <div className="order-2 h-full">
                        <div className="p-5 border rounded-lg h-full border-gray-200 shadow-sm">
                          <h4 className="text-sm font-semibold mb-3 text-gray-900">Password must meet the following requirements:</h4>
                          <ul className="space-y-3">
                            {passwordRules.map((rule, idx) => {
                              const passed = hasInput && rule.test(passwordValue);
                              return (
                                <li key={idx} className={`text-sm flex items-center gap-2 ${passed ? "text-gray-500" : "text-gray-500"}`}>
                                  <div className={`w-2 h-2 rounded-full ${passed ? "bg-green-500" : "bg-gray-300"}`} />
                                  <span className={passed ? "text-gray-400 line-through transition-all duration-300" : "transition-all duration-300"}>
                                    {rule.label}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {form.formState.errors.root && (
                      <div className="text-red-500 text-sm">{form.formState.errors.root.message}</div>
                    )}

                    <div className="flex justify-end pt-2">
                      <Button
                        type="submit"
                        className="px-8 bg-blue-500 hover:bg-blue-600 text-white min-w-[150px]"
                        disabled={!form.formState.isValid || form.formState.isSubmitting}
                      >
                        {form.formState.isSubmitting ? "Setting Password..." : "Set Password"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </div>
            )}

            {/* Step 3: Success State */}
            {status === "success" && (
              <div className="space-y-4 animate-in fade-in zoom-in duration-300 text-center">
                <div className="flex justify-center">
                  <CheckCircle className="h-12 w-12 text-green-500" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  Password set successfully
                </h2>
                {/* <p className="text-gray-500 text-sm">{message}</p> */}
                <Button
                  onClick={onContinueToLogin}
                  className="w-full mt-4 bg-green-600 hover:bg-green-700"
                >
                  Continue to Login
                </Button>
              </div>
            )}

            {/* Failure State */}
            {status === "failure" && (
              <div className="space-y-4 animate-in fade-in zoom-in duration-300 text-center">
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

        {/* Footer */}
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
