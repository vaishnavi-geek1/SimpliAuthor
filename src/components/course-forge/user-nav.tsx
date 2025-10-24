"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useCookie } from "@/hooks/use-cookie";
import type { User, UserRole } from "@/types/course";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearAllAuthCookies } from "@/lib/auth";
import { useEffect, useState } from "react";

export function UserNav() {
  const [user, setUser] = useCookie<User | null>("userData", null);
  const [, setRole] = useCookie<UserRole | null>("role", null);
  const [userData, setUserData] = useState(user);
  const router = useRouter();
  const handleLogout = () => {
    setRole(null);
    setUser(null);
    clearAllAuthCookies();
    router.replace("/login");
  };

  useEffect(() => {
    setUserData(user);
  }, [user]);

  if (!userData) {
    return null;
  }

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`.toUpperCase();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={userData.avatar} alt={`@${userData.firstName}`} />
            <AvatarFallback>
              {getInitials(userData.firstName, userData.lastName)}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm text-black font-medium leading-none">
              {userData.firstName} {userData.lastName}
            </p>
            <p className="text-xs leading-none text-muted-foreground">
              {userData.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10">
          <Link href="/profile">Profile</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10">
          <Link href="/change-password">Change Password</Link>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleLogout} className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10">Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
