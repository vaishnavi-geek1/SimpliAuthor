import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Super Admin Login',
};

export default function SuperAdminAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
