import { redirect } from 'next/navigation';
import { getServerAuth } from '@/lib/auth-server';

export default async function DashboardHome() {
  const { userRole, user } = await getServerAuth();

  if (!userRole) {
    redirect('/login');
  }

  const plan = String(user?.subscriptionPlan ?? "").trim().toUpperCase();
  const isFree = ["FREE", "FREEMIUM", "FREE FOR LIFE"].includes(plan);

  if (isFree && userRole !== "SUPER_ADMIN") {
    redirect('/scorm-creator');
  }

  switch (userRole) {
    case 'AUTHOR':
      redirect('/author');
    case 'TENANT':
      redirect('/tenant-admin');
    case 'SUPER_ADMIN':
      redirect('/super-admin');
    case 'BILLING_ADMIN':
      redirect('/tenant-admin');
    case 'CO_ADMIN':
      redirect('/tenant-admin');
    default:
      redirect('/login');
  }
}

