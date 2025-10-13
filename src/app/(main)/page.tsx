'use client';

import { useLocalStorage } from '@/hooks/use-local-storage';
import { User, UserRole } from '@/types/course';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardHome() {
  const [userRole] = useLocalStorage<UserRole | null>('userRole', null);
  const [user] = useLocalStorage<User | null>('user', null);
  const router = useRouter();

  useEffect(() => {
    if (!userRole) {
      router.replace('/login');
      return;
    }
    if (user?.subscriptionPlan === 'FREE for LIFE') {
      router.replace('/scorm-creator');
      return;
    }
    switch (userRole) {
      case 'AUTHOR':
        router.replace('/author');
        break;
      case 'TENANT':
        router.replace('/tenant-admin');
        break;
      case 'SUPER_ADMIN':
        router.replace('/super-admin');
        break;
      default:
        router.replace('/login');
    }
  }, [userRole, user, router]);

  return (
    <div className="flex h-full w-full items-center justify-center">
      <p>Redirecting...</p>
    </div>
  );
}
