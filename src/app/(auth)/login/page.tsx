"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import MainLogo from "@/assets/images/main_logo.jpg";
import { User, UserRole } from "@/types/course";
import { useLogin } from "@/hooks/use-login";
import { useCookie } from "@/hooks/use-cookie";
import { setAuthTokenCookie, setWorkspaceDataCookie, updateCookiesFromApiResponse } from "@/lib/auth";
import logoUrl from "@/svg/SimpliAuthor_logo_updated.svg?url";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";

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
    <div className="min-h-screen flex items-center justify-center bg-[#3F51B5] bg-[url('/images/login-page-bg.png')] bg-no-repeat bg-top py-8">
      <div className="w-full max-w-md">
        <Card className="shadow-sm">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <Image
                src={logoUrl}
                alt="SimpliAuthor Logo"
                width={180}
                height={60}
              />
            </div>
            <CardTitle className="text-center text-2xl">Welcome!</CardTitle>
            <p className="text-center text-muted-foreground">
              Sign in to continue
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-2.5 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter email"
                    className="pl-9"
                    {...register("email")}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-2.5 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter password"
                    className="pl-9 pr-9"
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {errors.root && (
                <p className="text-center text-sm text-red-600">
                  {errors.root.message}
                </p>
              )}

              <Button variant={"secondary"} type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Logging in..." : "Log In"}
              </Button>
            </form>

            <div className="text-center mt-4">
              <Link href="/password" className="text-sm underline">
                Trouble logging in?
              </Link>
            </div>

            <div className="text-center mt-4 text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="underline">
                Register
              </Link>
            </div>
            {/* <div className="text-center mt-3">
              <Link href="/register" className="px-2">
                <strong>Register</strong>
              </Link>
              to create an account.
            </div> */}
          </CardContent>
        </Card>

        <div className="text-center mt-6 text-white">
          {/* <p className="mb-1">Empowering People to Succeed through Learning</p> */}
          <p className="text-sm">
            © Copyright {new Date().getFullYear()} SimpliAuthor |{" "}
            <Link href="/privacy" className="underline" target="_blank">
              Privacy Policy
            </Link>{" "}
            |{" "}
            <Link href="/contact" className="underline" target="_blank">
              Contact Us
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
