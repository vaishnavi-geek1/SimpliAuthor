"use client";

import { ReactNode } from "react";
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
  SidebarContent,
} from "@/components/ui/sidebar";
import { CourseExplorer } from "@/features/courses/components/course-explorer";
import { AppHeader } from "@/components/layouts/header";
import { AppFooter } from "@/components/layouts/footer";

export function MainLayoutClient({ children }: { children: ReactNode }) {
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
            </div>
          </SidebarInset>
        </div>
        <AppFooter />
      </div>
    </SidebarProvider>
  );
}
