
'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { UserNav } from './user-nav';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeToggle } from './theme-toggle';
import { Button } from '@/components/ui/button';
import { Gem } from 'lucide-react';

export function AppHeader() {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b bg-card px-4 md:px-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="md:hidden" />
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.svg" width={32} height={32} alt="CourseForge Logo" className="rounded-md" />
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            CourseForge
          </h1>
        </Link>
      </div>
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="sm">
            <Link href="/subscriptions">
                <Gem className="mr-2 h-4 w-4"/>
                Upgrade Subscription
            </Link>
        </Button>
        <ThemeToggle />
        <UserNav />
      </div>
    </header>
  );
}
