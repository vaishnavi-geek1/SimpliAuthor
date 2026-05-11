'use client';

import { useParams } from 'next/navigation';
import TemplateDetailContainer from '@/features/templates/components/template-detail/template-detail-container';

export default function TemplateDetailPage() {
    const params = useParams();
    const templateId = params.templateId as string;

    return (
        <div className="container mx-auto py-8 px-4">
            <TemplateDetailContainer templateId={templateId} />
        </div>
    );
}
