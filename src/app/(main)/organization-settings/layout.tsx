import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Organization Settings',
};

export default function OrganizationSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
