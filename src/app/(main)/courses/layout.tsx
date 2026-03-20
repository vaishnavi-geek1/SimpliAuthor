import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Courses',
};

export default function CoursesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
