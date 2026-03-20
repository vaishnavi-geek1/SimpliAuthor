import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Super Admin Dashboard',
};

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
