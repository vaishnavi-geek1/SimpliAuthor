
'use client';

import { UserManagement } from '@/features/users/components/user-management';

export default function UserManagementPage() {
  return (
    <UserManagement 
        title="User Management"
        description="Add, edit, or remove user access."
    />
  );
}
