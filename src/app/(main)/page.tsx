
'use client';

import { useLocalStorage } from '@/hooks/use-local-storage';
import { UserRole } from '@/types/course';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardHome() {
    const [userRole] = useLocalStorage<UserRole | null>('userRole', null);
    const router = useRouter();

    useEffect(() => {
        if (userRole) {
        
            switch(userRole) {
                case 'Author':
                    router.replace('/courses');
                    break;
                case 'Tenant Admin':
                    router.replace('/tenant-admin');
                    break;
                case 'Super Admin':
                    router.replace('/super-admin');
                    break;
                default:
                    // If role is somehow invalid, go to login
                    router.replace('/login');
            }
        } else {
            // This case should ideally be handled by the layout,
            // but as a fallback, redirect to login.
            router.replace('/login');
        }
    }, [userRole, router]);

  return (
    <div className="flex h-full w-full items-center justify-center">
        <p>Redirecting...</p>
    </div>
  );
}

    