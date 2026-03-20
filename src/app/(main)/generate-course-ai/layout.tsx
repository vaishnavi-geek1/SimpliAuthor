import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Course Generator',
};

export default function GenerateCourseAiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
