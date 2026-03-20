import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Preview',
};

export default function PreviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
