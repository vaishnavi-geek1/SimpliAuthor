
'use client';

import { SidebarTrigger } from '@/components/custom/Sidebar';
import { UserNav } from './user-nav';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeToggle } from './theme-toggle';

export function AppHeader({ onOpenSidebar }: { onOpenSidebar?: () => void }) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b bg-card px-4 md:px-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="md:hidden" onClick={onOpenSidebar} />
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.svg" width={32} height={32} alt="CourseForge Logo" className="rounded-md" />
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            CourseForge
          </h1>
        </Link>
      </div>
      <div className="flex items-center gap-4">
        <ThemeToggle />
        <UserNav />
      </div>
    </header>
  );
}
