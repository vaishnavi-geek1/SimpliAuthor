'use client';

import { useParams } from 'next/navigation';
import TemplateDetailContainer from '@/features/templates/components/template-detail/template-detail-container';

export default function TemplateDetailPage() {
    const params = useParams();
    const templateId = params.templateId as string;

    return <TemplateDetailContainer templateId={templateId} />;
}
