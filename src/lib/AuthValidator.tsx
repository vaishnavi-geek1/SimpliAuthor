"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

const PUBLIC_PATHS = [
    "/login",
    "/register",
    "/favicon.ico",
    "/_next",
    "/api/health",
    "/privacy",
    "/contact",
    "/verification",
    "/password",
    "/change-password",
    "/password-verification",
    "/reset-password",
    "/lesson-templates",
    "/assets-library",
    "/images",
];

export default function AuthValidator() {
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const getCookie = (name: string) => {
            if (typeof document === 'undefined') return null;
            const value = `; ${document.cookie}`;
            const parts = value.split(`; ${name}=`);
            if (parts.length === 2) return parts.pop()?.split(';').shift();
            return null;
        };

        const clearCookiesAndRedirect = () => {
            if (typeof document !== 'undefined') {
                document.cookie = "authToken=; max-age=0; path=/;";
                document.cookie = "role=; max-age=0; path=/;";
                document.cookie = "workspaceType=; max-age=0; path=/;";
                document.cookie = "userData=; max-age=0; path=/;";
                document.cookie = "userId=; max-age=0; path=/;";
                document.cookie = "workspaceId=; max-age=0; path=/;";
            }
            router.push("/login");
        };

        const validate = async () => {
            // Skip validation if we are on a public path (like /login)
            if (pathname && PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p))) {
                return;
            }

            const token = getCookie("authToken");
            if (!token) {
                // If there's no token, but we are supposed to be authenticated, enforce it
                clearCookiesAndRedirect();
                return;
            }

            try {
                // Mimic the API call in middleware exactly
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/validate`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ token }),
                });

                if (!res.ok) {
                    clearCookiesAndRedirect();
                    return;
                }

                const data = await res.json();

                if (data?.status !== 200 || !data?.data?.valid) {
                    clearCookiesAndRedirect();
                }
            } catch (err) {
                console.error("Validation error:", err);
            }
        };

        validate();

        const interval = setInterval(() => {
            validate();
        }, 5 * 60 * 1000);

        return () => clearInterval(interval);
    }, [pathname, router]);

    return null;
}