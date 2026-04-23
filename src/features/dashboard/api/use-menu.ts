"use client";

import { useQuery } from "@tanstack/react-query";
import { listAllMenus, type MenuItemDto } from "@/features/dashboard/api/menus.api";
import { useCookie } from "@/hooks/use-cookie";
import { User, UserRole } from "@/types/course";

export function useMenu() {
  const [userRole] = useCookie<UserRole | null>("role", null);
  const [user] = useCookie<User | null>("userData", null);

  return useQuery<MenuItemDto[]>({
    // Include role and plan so cache changes when auth context changes
    queryKey: ["menu", "visible", userRole, user?.subscriptionPlan],
    queryFn: () => listAllMenus(),
    enabled: !!userRole && !!user,
    // Ensure we refresh when component mounts after login switch
    refetchOnMount: "always",
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    staleTime: 0,
  });
}


