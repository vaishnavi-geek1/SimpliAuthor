import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Organization Details',
};

export default function OrganizationDetailsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
