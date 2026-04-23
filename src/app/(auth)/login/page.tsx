"use client";


import { useEffect, useState } from "react";
import AuthLeftPanel from "@/features/auth/components/AuthLeftPanel";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserRole } from "@/types/course";
import { useLogin } from "@/features/auth/api/use-login";
import { updateCookiesFromApiResponse } from "@/lib/auth";
import logoUrl from "@/svg/SimpliAuthor_logo_updated.svg?url";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import '../auth.css';

// Zod schema
const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const [showPassword, setShowPassword] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    const cookieMatch =
      typeof document !== "undefined"
        ? document.cookie.match(/(?:^|; )authToken=([^;]*)/)
        : null;
    const tokenCookie = cookieMatch ? decodeURIComponent(cookieMatch[1]) : null;

    if (tokenCookie) {
      const params = new URLSearchParams(window.location.search);
      const redirectTo = params.get("redirectTo");
      router.replace(
        redirectTo && redirectTo.startsWith("/") ? redirectTo : "/"
      );
    }
  }, [router]);

  const onSubmit = async (data: LoginFormData) => {
    try {
      const res: any = await login.mutateAsync(data);

      // Use the new comprehensive cookie update function
      updateCookiesFromApiResponse(res, 7);

      // Navigate directly to the correct landing page to avoid relying on refresh
      const role = res?.data?.workspaces?.[0]?.role as UserRole;
      const workspaceType = String(res?.data?.workspaces?.[0]?.workspaceType || '').toUpperCase();

      // Navigate directly to the correct landing page to avoid relying on refresh
      const isFree = ["FREE", "FREEMIUM", "FREE FOR LIFE"].includes(workspaceType);
      let target = "/";
      if (role === "SUPER_ADMIN") target = "/super-admin";
      else if ((role === "AUTHOR" || role === "TENANT") && isFree) target = "/scorm-creator";
      else if (role === "AUTHOR" && workspaceType === "TRIAL") target = "/author";
      else if (role === "TENANT" && workspaceType === "TRIAL") target = "/tenant-admin";
      else if (role === "BILLING_ADMIN") target = "/tenant-admin";
      else if (role === "CO_ADMIN") target = "/tenant-admin";
      else {
        switch (role) {
          case "AUTHOR":
            target = "/author";
            break;
          case "TENANT":
            target = "/tenant-admin";
            break;
          default:
            target = "/";
        }
      }

      window.location.href = target;

    } catch (err: any) {
      // API error: show it under the form
      setError("root", {
        message: err?.data?.error ?? "Login failed. Please try again.",
      });
    }
  };

  return (

    <div className="auth-page-container">
      <AuthLeftPanel />


      <div className="auth-right-panel">
        <header className="auth-header">
          <div className="auth-logo">
            <Image src={logoUrl} width={250}
              height={100} alt="SimpliAuthor Logo" />
          </div>
        </header>

        <main id="main-content" className="auth-content-area">
          <CardHeader>
            <CardTitle className="text-center">
              <h1 style={{ color: "#495057", fontSize: "1.53125rem" }}>Welcome!</h1>
              <div style={{ color: "#353535", fontSize: "14px", fontWeight: 400 }}>
                Sign in to continue
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <Label htmlFor="email" className="required">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-2.5 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter email"
                    className="pl-9"
                    {...register("email")}
                    aria-invalid={errors.email ? "true" : "false"}
                    aria-describedby={errors.email ? "email-error" : undefined}
                  />
                </div>
                {errors.email && (
                  <p id="email-error" className="mt-1 text-sm text-red-600" role="alert">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="password" className="required">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-2.5 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter password"
                    className="pl-9 pr-9"
                    {...register("password")}
                    aria-invalid={errors.password ? "true" : "false"}
                    aria-describedby={errors.password ? "password-error" : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground focus:outline-none"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p id="password-error" className="mt-1 text-sm text-red-600" role="alert">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {errors.root && (
                <p className="text-center text-sm text-red-600" aria-live="polite" role="alert">
                  {errors.root.message}
                </p>
              )}

              <Button variant={"secondary"} type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Logging in..." : "Log In"}
              </Button>
            </form>

            <div className="text-center mt-4">
              <Link href="/password" style={{ color: "#3f51b5", fontWeight: 400, fontSize: "14px" }}>
                Trouble logging in?
              </Link>
            </div>

            <div className="text-center mt-4 text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link href="/register" style={{ color: "#3f51b5", fontWeight: 400, fontSize: "14px" }}>
                Register
              </Link>
            </div>
          </CardContent>
        </main>

        <footer className="auth-footer">
          <p>
            © Copyright {new Date().getFullYear()} SimpliAuthor
            <span className="separator">|</span>
            <Link href="/privacy" target="_blank">
              Privacy Policy
            </Link>
            <span className="separator">|</span>
            <Link href="/contact" target="_blank">
              Contact Us
            </Link>
          </p>
        </footer>
      </div>
    </div>
  );
}
