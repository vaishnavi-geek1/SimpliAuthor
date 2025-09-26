
'use client';

import { ReactNode, useEffect, useState } from 'react';
import { SidebarContainer, SidebarContent as CustomSidebarContent, SidebarMobile } from '@/components/custom/Sidebar';
import { CourseExplorer } from '@/components/course-forge/course-explorer';
import { AppHeader } from '@/components/course-forge/header';
import { seedData } from '@/lib/db';
import { Skeleton } from '@/components/ui/skeleton';
import { AppFooter } from '@/components/course-forge/footer';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useRouter } from 'next/navigation';
import { User, UserRole } from '@/types/course';
import * as db from '@/lib/db';


export default function MainAppLayout({ children }: { children: ReactNode }) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [userRole] = useLocalStorage<UserRole | null>('userRole', null);
  const [user, setUser] = useLocalStorage<User | null>('user', null);
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    async function initialize() {
      try {
        if (!userRole) {
          router.push('/login');
          return;
        }

        // Fetch a default user based on role for demo purposes
        if (!user) {
          let users;
          if (userRole === 'Super Admin') {
            users = await db.getSuperAdmins();
          } else {
             const tenants = await db.getAll('tenants');
             if(tenants.length > 0) {
                users = await db.getUsersByTenant(tenants[0].id);
                users = users.filter(u => u.role === (userRole === 'Tenant Admin' ? 'Admin' : 'Author'));
             }
          }
          if (users && users.length > 0) {
            setUser(users[0]);
          }
        }
        await seedData();
      } catch (error) {
        console.error("Failed to seed database or fetch user:", error);
      } finally {
        setIsInitialized(true);
      }
    }
    initialize();
  }, [userRole, router, user, setUser]);
  // console.log({ isInitialized, userRole, user });
  if (!isInitialized || !userRole ) {
    return (
      <div className="flex h-screen w-full flex-col">
        <div className="flex h-16 items-center border-b bg-background px-4">
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="flex flex-1 overflow-hidden">
          <Skeleton className="hidden w-64 border-r md:block" />
          <div className="flex-1">
             <div className="p-8">
                <Skeleton className="h-[600px] w-full rounded-lg" />
            </div>
            <AppFooter />
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex h-screen w-full flex-col bg-background">
      <AppHeader onOpenSidebar={() => setMobileOpen(true)} />
      <div className="flex flex-1 overflow-hidden">
        <SidebarContainer className="w-64">
          <CustomSidebarContent>
            <CourseExplorer />
          </CustomSidebarContent>
        </SidebarContainer>
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="overflow-auto">
            <main>
              {children}
            </main>
            <AppFooter />
          </div>
        </div>
      </div>
      <SidebarMobile open={mobileOpen} onOpenChange={setMobileOpen}>
        <CustomSidebarContent>
          <CourseExplorer />
        </CustomSidebarContent>
      </SidebarMobile>
    </div>
  );
}
