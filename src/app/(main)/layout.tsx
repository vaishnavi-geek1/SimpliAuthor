"use client";

import { ReactNode, useEffect, useState } from "react";
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
  SidebarContent,
} from "@/components/ui/sidebar";
import { CourseExplorer } from "@/components/course-forge/course-explorer";
import { AppHeader } from "@/components/course-forge/header";
import { Skeleton } from "@/components/ui/skeleton";
import { AppFooter } from "@/components/course-forge/footer";
import { useCookie } from "@/hooks/use-cookie";
import { usePathname, useRouter } from "next/navigation";
import { User, UserRole } from "@/types/course";

export default function MainAppLayout({ children }: { children: ReactNode }) {
  const [userRole] = useCookie<UserRole | null>("role", null);
  const [user] = useCookie<User | null>("userData", null);
  const router = useRouter();
  const pathname = usePathname();

  // Redirect AUTHOR or TENANT on free plans to SCORM Converter (allow specific pages)
  useEffect(() => {
    if (!user || !userRole) return;
    const plan = String((user as any)?.subscriptionPlan ?? "").trim().toUpperCase();
    const isFree = plan === "FREE FOR LIFE" || plan === "FREEMIUM" || plan === "FREE";
    const isAuthOrTenant = userRole === "AUTHOR" || userRole === "TENANT";
    const allowList = ["/subscriptions", "/profile", "/change-password", "/ai-credit-transactions", "/billing", "/scorm-editor"]; // pages allowed on free plans
    const isAllowed = allowList.some((p) => pathname.startsWith(p));
    if (isFree && isAuthOrTenant && pathname !== "/scorm-creator" && !isAllowed) {
      router.replace("/scorm-creator");
    }
  }, [user, userRole, pathname, router]);

  if (!userRole || !user) {
    return (
      <div className="flex h-screen w-full flex-col">
        <div className="flex h-16 items-center border-b bg-background px-4">
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="flex flex-1 overflow-hidden">
          <Skeleton className="hidden w-64 border-r min-[1000px]:block" />
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex flex-col flex-1 min-h-0 overflow-auto">
              <div className="p-8">
                <Skeleton className="h-[600px] w-full rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full flex-col bg-background">
        <AppHeader />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar collapsible={true} className="border-0">
            <SidebarContent>
              <CourseExplorer />
            </SidebarContent>
          </Sidebar>
          <SidebarInset className="flex min-h-0 flex-col">
            <div className="flex flex-col flex-1 min-h-0 overflow-auto">
              <main id="main-content" className="flex-1">{children}</main>
              {/* <AppFooter /> */}
            </div>
          </SidebarInset>
        </div>
        <AppFooter />
      </div>
    </SidebarProvider>
  );
}
