import type { Metadata } from 'next';
import AssetLibraryClientLayout from './AssetLibraryClientLayout';

export const metadata: Metadata = {
  title: 'Asset Library',
  description: 'Manage all your creative assets in one place.',
};

export default function AssetLibraryLayout({ children }: { children: React.ReactNode }) {
  return <AssetLibraryClientLayout>{children}</AssetLibraryClientLayout>;
}
