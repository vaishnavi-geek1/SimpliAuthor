import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Lesson Templates',
};

export default function LessonTemplatesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
