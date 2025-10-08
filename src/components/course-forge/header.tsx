
'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { UserNav } from './user-nav';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeToggle } from './theme-toggle';
import { Button } from '@/components/ui/button';
import { Gem } from 'lucide-react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { UserRole } from '@/types/course';
import { usePathname } from 'next/navigation';
import orgLogo from "@/svg/SimpliAuthor_logo_updated.svg";

export function AppHeader() {
  const [userRole] = useLocalStorage<UserRole | null>('userRole', null);
  const showUpgradeButton = userRole === 'TENANT';
  const router=usePathname();
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b bg-card px-4 md:px-6">
      <div className="flex items-center gap-4">
        {
          router!=='/privacy'&& router!=='/contact'&& router!=='/register'&&  !router.startsWith('/verification') && <SidebarTrigger />
        }
        <Link href="/" className="flex items-center gap-2">
          <Image src={orgLogo} width={32} height={32} alt="SimpliAuthor Logo" className="rounded-md" />
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            SimpliAuthor
          </h1>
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
