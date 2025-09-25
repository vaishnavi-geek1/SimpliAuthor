
'use client';

import { UserManagement } from '@/components/course-forge/user-management';

export default function UserManagementPage() {
  return (
    <UserManagement 
        title="Super Admin Management"
        description="Add, edit, or remove administrators who can access the super admin part of the application."
    />
  );
}
