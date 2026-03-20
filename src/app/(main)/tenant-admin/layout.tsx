import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tenant Admin Dashboard',
};

export default function TenantAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
