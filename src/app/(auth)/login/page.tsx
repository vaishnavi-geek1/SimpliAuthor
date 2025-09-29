"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { UserRole } from "@/types/course";
import { User, Shield, Gem } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useLogin } from "@/hooks/use-login";
import { useEffect, useState } from "react";
import { setAuthTokenCookie, setWorkspaceDataCookie } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [, setRole] = useLocalStorage<UserRole | null>("userRole", null);
  const [, setToken] = useLocalStorage<string | null>("authToken", null);
  const [error, setError] = useState<string | null>(null);
  const login = useLogin();

  // If already authenticated, redirect away from login (handles back button cache)
  useEffect(() => {
    const cookieMatch = typeof document !== 'undefined' ? document.cookie.match(/(?:^|; )authToken=([^;]*)/) : null;
    const tokenCookie = cookieMatch ? decodeURIComponent(cookieMatch[1]) : null;
    const tokenLocal = (() => { try { return localStorage.getItem('authToken'); } catch { return null; } })();
    if (tokenCookie || tokenLocal) {
      const params = new URLSearchParams(window.location.search);
      const redirectTo = params.get('redirectTo');
      router.replace(redirectTo && redirectTo.startsWith('/') ? redirectTo : '/');
    }
  }, [router]);

  const handleApiLogin = async (role: UserRole) => {
    setError(null);
    const email = role === "Tenant Admin" ? "tenant@example.com" : "guest@example.com";
    const password = "password";
    try {
      const res: any = await login.mutateAsync({ email, password });
      const token = res.data.token;
      if (token) {
        setToken(token);
        setAuthTokenCookie(token);
        setWorkspaceDataCookie(res.data);
      }
      setRole(role);
      router.push("/");
    } catch (e: any) {
      setError(e?.message ?? "Login failed");
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="mb-8 flex items-center gap-2">
        <Image src="/logo.svg" width={40} height={40} alt="CourseForge Logo" />
        <h1 className="text-4xl font-bold tracking-tight text-foreground">
          CourseForge
        </h1>
      </div>
      <div className="w-full max-w-4xl mx-auto">
        <h2 className="text-2xl font-semibold text-center mb-2">
          Welcome Back!
        </h2>
        <p className="text-muted-foreground text-center mb-8">
          This is a static login page. Please select a role to proceed.
        </p>
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="flex flex-col justify-between">
            <div>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <User className="h-8 w-8 text-muted-foreground" />
                  <CardTitle>Author</CardTitle>
                </div>
                <CardDescription>
                  Create and manage course content.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-1">
                <p>
                  Username:{" "}
                  <span className="font-mono text-foreground">author</span>
                </p>
                <p>
                  Password:{" "}
                  <span className="font-mono text-foreground">password</span>
                </p>
              </CardContent>
            </div>
            <CardFooter>
              <Button className="w-full" onClick={() => handleApiLogin("Author")} disabled={login.isPending}>
                Login as Author
              </Button>
            </CardFooter>
          </Card>
          <Card className="flex flex-col justify-between">
            <div>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <Shield className="h-8 w-8 text-muted-foreground" />
                  <CardTitle>Tenant Admin</CardTitle>
                </div>
                <CardDescription>
                  Manage users and organization settings.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-1">
                <p>
                  Username:{" "}
                  <span className="font-mono text-foreground">tenantadmin</span>
                </p>
                <p>
                  Password:{" "}
                  <span className="font-mono text-foreground">password</span>
                </p>
              </CardContent>
            </div>
            <CardFooter>
              <Button
                className="w-full"
                onClick={() => handleApiLogin("Tenant Admin")}
                disabled={login.isPending}
              >
                Login as Tenant Admin
              </Button>
            </CardFooter>
          </Card>
          <Card className="flex flex-col justify-between">
            <div>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <Gem className="h-8 w-8 text-muted-foreground" />
                  <CardTitle>Super Admin</CardTitle>
                </div>
                <CardDescription>Oversee the entire platform.</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-1">
                <p>
                  Username:{" "}
                  <span className="font-mono text-foreground">superadmin</span>
                </p>
                <p>
                  Password:{" "}
                  <span className="font-mono text-foreground">password</span>
                </p>
              </CardContent>
            </div>
            <CardFooter>
              <Button
                className="w-full"
                onClick={() => { }}
                disabled
              >
                Login as Super Admin
              </Button>
              {error ? (
                <p className="mt-6 text-center text-sm text-red-600">{error}</p>
              ) : null}
            </CardFooter>
          </Card>
        </div>
        <div className="mt-8 text-center text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-primary hover:underline"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}
