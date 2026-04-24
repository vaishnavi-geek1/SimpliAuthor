import { Metadata } from 'next';
import { cookies } from 'next/headers';

type Props = {
  params: Promise<{ lessonId: string }>;
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lessonId } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get('authToken')?.value;
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (token && baseUrl) {
    try {
      const res = await fetch(`${baseUrl}/api/lessons/${lessonId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const result = await res.json();
        const title = result?.data?.title;
        if (title) return { title: `Editor - ${title}` };
      }
    } catch (error) {
      console.error('Metadata fetch error (lesson):', error);
    }
  }

  return { title: 'Lesson Editor' };
}

export default function LessonEditorLayout({ children }: Props) {
  return children;
}
