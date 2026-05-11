'use client';

import { useParams } from 'next/navigation';
import CoursePreviewContainer from '@/features/templates/components/preview/course-preview-container';

export default function CoursePreviewPage() {
    const params = useParams();
    const templateId = params.templateId as string;

    return <CoursePreviewContainer templateId={templateId} />;
}
