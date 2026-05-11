'use client';

import { useParams } from 'next/navigation';
import LessonPreviewContainer from '@/features/templates/components/preview/lesson-preview-container';

export default function LessonPreviewPage() {
    const params = useParams();
    const lessonId = params.lessonId as string;

    return <LessonPreviewContainer lessonId={lessonId} />;
}
