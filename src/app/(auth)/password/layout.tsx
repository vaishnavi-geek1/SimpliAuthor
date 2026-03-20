import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Forgot Password',
};

export default function PasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
