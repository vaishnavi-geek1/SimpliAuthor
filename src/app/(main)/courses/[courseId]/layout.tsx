import { Metadata } from 'next';
import { cookies } from 'next/headers';

type Props = {
  params: { courseId: string };
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { courseId } = params;
  const cookieStore = await cookies();
  const token = cookieStore.get('authToken')?.value;
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (token && baseUrl) {
    try {
      const res = await fetch(`${baseUrl}/api/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const result = await res.json();
        const title = result?.data?.title;
        if (title) return { title };
      }
    } catch (error) {
      console.error('Metadata fetch error (course):', error);
    }
  }

  return { title: 'Course Details' };
}

export default function CourseItemLayout({ children }: Props) {
  return children;
}
