import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'File Library',
};

export default function FileLibraryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
