
'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { UserNav } from '@/features/users/components/user-nav';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { Button } from '@/components/ui/button';
import { Gem } from 'lucide-react';
import { useCookie } from '@/hooks/use-cookie';
import { UserRole } from '@/types/course';
import { usePathname } from 'next/navigation';
import logoUrl from "@/svg/SimpliAuthor_logo_updated.svg?url";

export function AppHeader() {
  const [userRole] = useCookie<UserRole | null>('role', null);
  const showUpgradeButton = userRole === 'TENANT';
  const router = usePathname();
  return (
    <header className="flex h-16 shrink-0 items-center justify-between bg-card px-2 md:px-2">
      <div className="flex items-center gap-4">
        {
          router !== '/privacy' && router !== '/contact' && router !== '/register' && !router.startsWith('/verification') && !router.startsWith('/password-verification') && !router.startsWith('/reset-password') && !router.startsWith('/password-update') && <SidebarTrigger />
        }
        <Link href="/" className="flex items-center gap-2">
          <Image src={logoUrl} width={150} height={50} className="h-10 w-auto" alt="SimpliAuthor Logo" />
        </Link>
      </div>
      <div className="flex items-center gap-4">
        {showUpgradeButton && (
          <Button variant={'secondary'} asChild size="sm" className="gap-1">
            <Link href="/subscriptions">
              <Gem className="h-4 w-4" />
              Upgrade
            </Link>
          </Button>
        )}
        {/* <ThemeToggle /> */}
        <UserNav />
      </div>
    </header>
  );
}
