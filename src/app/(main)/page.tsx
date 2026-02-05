'use client';

import { useCookie } from '@/hooks/use-cookie';
import { User, UserRole } from '@/types/course';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardHome() {
  const [userRole] = useCookie<UserRole | null>('role', null);
  const [user] = useCookie<User | null>('userData', null);
  const router = useRouter();

  useEffect(() => {
    if (!userRole) {
      router.replace('/login');
      return;
    }
    if (user?.subscriptionPlan === 'FREEMIUM' && userRole != "SUPER_ADMIN") {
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
      case 'BILLING_ADMIN':
        router.replace('/tenant-admin');
        break;
      case 'CO_ADMIN':
        router.replace('/tenant-admin');
        break;
      default:
        router.replace('/login');
    }
  }, [userRole, user, router]);

  return (
    <div className="flex h-full w-full items-center justify-center">
      <p>Redirecting ...</p>
    </div>
  );
}
