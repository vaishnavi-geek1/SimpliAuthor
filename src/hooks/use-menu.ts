"use client";

import { useQuery } from "@tanstack/react-query";
import { listAllMenus, type MenuItemDto } from "@/store/feature/api/menus";

const MENU_KEY = ["menu", "all"] as const;

export function useMenu() {
  return useQuery<MenuItemDto[]>({
    queryKey: MENU_KEY,
    queryFn: () => listAllMenus(),
  });
}


