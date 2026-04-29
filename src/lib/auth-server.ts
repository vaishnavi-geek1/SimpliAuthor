import { cookies } from 'next/headers';
import { UserRole, User } from '@/types/course';

export async function getServerAuth() {
  const cookieStore = await cookies();
  
  const roleValue = cookieStore.get('role')?.value;
  const userDataValue = cookieStore.get('userData')?.value;
  
  let userData: User | null = null;
  if (userDataValue) {
    try {
      userData = JSON.parse(decodeURIComponent(userDataValue));
    } catch (e) {
      console.error("Failed to parse userData cookie on server", e);
    }
  }
  
  return {
    userRole: roleValue as UserRole | undefined,
    user: userData,
    isLoggedIn: !!cookieStore.get('authToken')?.value
  };
}
