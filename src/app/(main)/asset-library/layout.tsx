'use client';

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Image as ImageIcon, Video as VideoIcon, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';

export default function AssetLibraryLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const navigationItems = [
    {
      name: 'Images',
      href: '/asset-library/images',
      icon: ImageIcon,
    },
    {
      name: 'Videos',
      href: '/asset-library/videos',
      icon: VideoIcon,
    },
    {
      name: 'Files',
      href: '/asset-library/files',
      icon: FileText,
    },
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Header at Top */}
      <div className="bg-background px-8 py-6 flex-shrink-0">
        <h1 className="font-sans font-bold tracking-tight text-[18px] md:text-[28px]">Asset Library</h1>
        <p className="font-sans text-[16px] md:text-[18px] text-muted-foreground transition-colors text-accent-foreground">Manage all your creative assets in one place.</p>
      </div>

      {/* Main Content Area with Sidebar */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Navigation (desktop only) */}
        <div className="hidden lg:block w-64 flex-shrink-0 p-4 mb-8 pb-2 ">
          <Card className="h-full">
            <div className="p-2">
              <nav className="space-y-1">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-md text-md font-medium transition-colors',
                        isActive
                          ? 'bg-secondary text-card shadow-sm hover:bg-secondary/80'
                          : 'text-card-foreground hover:text-card hover:bg-secondary/80'
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </Card>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden bg-background ml-0 lg:ml-2">
          {/* Mobile/Tablet top tabs (Images / Videos / Files) */}
          <div className="block lg:hidden px-4 pt-4">
            <Card className="p-2">
              <nav className="inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground w-full">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        'inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium transition-all',
                        isActive
                          ? 'bg-secondary text-card shadow-sm hover:bg-secondary/80'
                          : 'text-card-foreground hover:text-card hover:bg-secondary/80'
                      )}
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
            </Card>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
