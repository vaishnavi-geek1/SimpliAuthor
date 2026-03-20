import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Asset Library',
};

export default function AssetLibraryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
