import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Manage Clients',
};

export default function ClientManagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
