import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'SCORM Editor',
};

export default function ScormEditorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
