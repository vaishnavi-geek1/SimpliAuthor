
'use client';

import { ReactNode, useEffect, useState } from 'react';
import { SidebarProvider, Sidebar, SidebarInset, SidebarContent } from '@/components/ui/sidebar';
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

  useEffect(() => {
    async function initialize() {
      try {
        if (!userRole) {
          router.push('/login');
          return;
        }
        
        await seedData();
        
        let currentUser = user;

        if (!currentUser) {
          let users;
          if (userRole === 'Super Admin') {
            users = await db.getSuperAdmins();
            if (users.length === 0) {
              const superAdmin: User = { 
                id: 'super-admin-1', 
                firstName: 'Super', 
                lastName: 'Admin', 
                email: 'super@admin.com', 
                role: 'Admin', 
                status: 'Active',
                subscriptionPlan: 'Platinum'
              };
              await db.addOrUpdate('users', superAdmin);
              users = [superAdmin];
            }
          } else { // Tenant Admin or Author
             const tenants = await db.getAll('tenants');
             let tenantId;

             if (tenants.length > 0) {
                tenantId = tenants[0].id;
             } else {
                tenantId = 'default-tenant-1';
                await db.addOrUpdate('tenants', {
                    id: tenantId,
                    name: 'Default Organization',
                    status: 'active',
                    billingPlan: 'free',
                    subdomain: 'default',
                    primaryContact: { name: 'Admin', email: 'admin@default.com' },
                    secondaryContact: { name: '', email: '' }
                });
             }
             
             users = await db.getUsersByTenant(tenantId);
             const roleToFind = userRole === 'TENANT' ? 'Admin' : 'Author';
             let roleUsers = users.filter(u => u.role === roleToFind);

             if (roleUsers.length === 0) {
                const defaultUser: User = {
                    id: `${roleToFind.toLowerCase()}-1`,
                    tenantId: tenantId,
                    firstName: roleToFind,
                    lastName: 'User',
                    email: `${roleToFind.toLowerCase()}@default.com`,
                    role: roleToFind,
                    status: 'Active',
                    subscriptionPlan: 'FREE for LIFE'
                };
                await db.addOrUpdate('users', defaultUser);
                roleUsers = [defaultUser];
             }
             users = roleUsers;
          }

          if (users && users.length > 0) {
            currentUser = users[0];
            if (!currentUser.subscriptionPlan) {
              currentUser.subscriptionPlan = 'FREE for LIFE';
            }
            setUser(currentUser);
          }
        }
      } catch (error) {
        console.error("Failed to seed database or fetch user:", error);
      } finally {
        setIsInitialized(true);
      }
    }
    initialize();
  }, [userRole, router, user, setUser]);

  if (!isInitialized || !userRole || !user) {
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
    <SidebarProvider>
      <div className="flex h-screen w-full flex-col bg-background">
        <AppHeader />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar collapsible={true} className="border-r">
            <SidebarContent>
              <CourseExplorer />
            </SidebarContent>
          </Sidebar>
          <SidebarInset className="flex flex-col">
            <div className="overflow-auto">
              <main>
                {children}
              </main>
              {/* <AppFooter /> */}
            </div>
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}
