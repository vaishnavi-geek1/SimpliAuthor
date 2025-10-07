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
import { seedData } from "@/lib/db";
import { Skeleton } from "@/components/ui/skeleton";
import { AppFooter } from "@/components/course-forge/footer";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useRouter } from "next/navigation";
import { User, UserRole } from "@/types/course";
import * as db from "@/lib/db";

export default function MainAppLayout({ children }: { children: ReactNode }) {
  const [userRole] = useLocalStorage<UserRole | null>("userRole", null);
  const [user] = useLocalStorage<User | null>("user", null);
  const router = useRouter();

  if (!userRole || !user) {
    return (
      <div className="flex h-screen w-full flex-col">
        <div className="flex h-16 items-center border-b bg-background px-4">
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="flex flex-1 overflow-hidden">
          <Skeleton className="hidden w-64 border-r md:block" />
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex flex-col flex-1 min-h-0 overflow-auto">
              <div className="p-8">
                <Skeleton className="h-[600px] w-full rounded-lg" />
              </div>
              <AppFooter />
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
          <Sidebar collapsible={true} className="border-r">
            <SidebarContent>
              <CourseExplorer />
            </SidebarContent>
          </Sidebar>
          <SidebarInset className="flex min-h-0 flex-col">
            <div className="flex flex-col flex-1 min-h-0 overflow-auto">
              <main className="flex-1">{children}</main>
              <AppFooter />
            </div>
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}
