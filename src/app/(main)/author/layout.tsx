import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Author Dashboard',
};

export default function AuthorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
