import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'SCORM Creator',
};

export default function ScormCreatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
