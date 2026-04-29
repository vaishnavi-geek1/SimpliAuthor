import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getServerAuth } from "@/lib/auth-server";
import { MainLayoutClient } from "@/app/(main)/main-layout-client";
import { PlanGuard } from "@/app/(main)/plan-guard";

export default async function MainAppLayout({ children }: { children: ReactNode }) {
  const { user, userRole } = await getServerAuth();

  if (!user || !userRole) {
    redirect("/login");
  }

  return (
    <MainLayoutClient>
      <PlanGuard user={user} userRole={userRole}>
        {children}
      </PlanGuard>
    </MainLayoutClient>
  );
}

