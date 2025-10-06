
'use client';

import { useLocalStorage } from '@/hooks/use-local-storage';
import type { User, UserRole } from '@/types/course';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { clearAllAuthCookies } from '@/lib/auth';

  
export function RoleSwitcher() {
  const [role, setRole] = useLocalStorage<UserRole | null>('userRole', 'AUTHOR');
  const [, setUser] = useLocalStorage<User | null>('user', null);
  const router = useRouter();


  const handleLogout = () => {
    // By setting role to null, the layout effect will trigger redirection to login
    setRole(null);
    setUser(null);
    clearAllAuthCookies();
    try { localStorage.removeItem('authToken'); } catch {}
    router.replace('/login');
  }

  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-sm font-medium text-muted-foreground sm:inline">
        Role: <span className="font-semibold text-foreground">{role}</span>
      </span>
      <Button asChild variant="link" onClick={handleLogout} className="text-sm">
        <Link href="/login">Logout</Link>
      </Button>
    </div>
  );
}
