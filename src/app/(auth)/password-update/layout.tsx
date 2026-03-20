import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Update Password',
};

export default function PasswordUpdateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
