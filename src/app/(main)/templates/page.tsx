'use client';

import TemplatesListContainer from '@/features/templates/components/list/templates-list-container';

export default function TemplatesPage() {
    return (
        <div className="container mx-auto py-8 px-4">
            <header className="mb-8">
                <h1 className="text-3xl font-extrabold tracking-tight">Course Templates</h1>
                <p className="text-muted-foreground mt-2">Manage and reuse your course templates across different modules.</p>
            </header>
            
            <TemplatesListContainer />
        </div>
    );
}
