import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Branding',
};

export default function BrandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
