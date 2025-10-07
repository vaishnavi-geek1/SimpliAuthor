"use client";

import { useQuery } from "@tanstack/react-query";
import { listAllMenus, type MenuItemDto } from "@/store/feature/api/menus";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { User, UserRole } from "@/types/course";

export function useMenu() {
  const [userRole] = useLocalStorage<UserRole | null>("userRole", null);
  const [user] = useLocalStorage<User | null>("user", null);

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


