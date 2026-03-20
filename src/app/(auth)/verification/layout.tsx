import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Verify Account',
};

export default function VerificationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
