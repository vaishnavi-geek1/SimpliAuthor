"use client";

import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { User, UserRole } from "@/types/course";

interface PlanGuardProps {
  children: ReactNode;
  user: User;
  userRole: UserRole;
}

export function PlanGuard({ children, user, userRole }: PlanGuardProps) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const plan = String((user as any)?.subscriptionPlan ?? "").trim().toUpperCase();
    const isFree = plan === "FREE FOR LIFE" || plan === "FREEMIUM" || plan === "FREE";
    const isAuthOrTenant = userRole === "AUTHOR" || userRole === "TENANT";
    
    const allowList = [
      "/subscriptions", 
      "/profile", 
      "/change-password", 
      "/ai-credit-transactions", 
      "/billing", 
      "/scorm-editor"
    ]; 
    
    const isAllowed = allowList.some((p) => pathname.startsWith(p));
    
    if (isFree && isAuthOrTenant && pathname !== "/scorm-creator" && !isAllowed) {
      router.replace("/scorm-creator");
    }
  }, [user, userRole, pathname, router]);

  return <>{children}</>;
}
