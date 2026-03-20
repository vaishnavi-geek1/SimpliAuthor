import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Verify Password',
};

export default function PasswordVerificationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
