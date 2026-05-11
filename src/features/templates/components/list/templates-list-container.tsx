'use client';

import { useState, useMemo } from 'react';
import { useTemplates, useDeleteTemplate, useUpdateTemplate } from '@/features/templates/api/use-templates';
import { Template } from '@/types/course';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import TemplateActions from '@/features/templates/components/list/template-actions';
import TemplatesGrid from '@/features/templates/components/list/templates-grid';
import TemplatesTable from '@/features/templates/components/list/templates-table';
import { Skeleton } from '@/components/ui/skeleton';

export default function TemplatesListContainer() {
    const { data: templates, isLoading } = useTemplates();
    const deleteTemplateMutation = useDeleteTemplate();
    const updateTemplateMutation = useUpdateTemplate();
    const { toast } = useToast();

    const [searchQuery, setSearchQuery] = useState('');
    const [viewType, setViewType] = useState<'grid' | 'table'>('grid');
    const [sortBy, setSortBy] = useState<'name' | 'createdAt'>('createdAt');

    const filteredTemplates = useMemo(() => {
        if (!templates?.items) return [];
        
        let filtered = [...templates.items] as unknown as Template[];
        
        if (searchQuery) {
            filtered = filtered.filter(t => 
                t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()))
            );
        }

        if (sortBy === 'name') {
            filtered.sort((a, b) => a.name.localeCompare(b.name));
        } else {
            filtered.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        }

        return filtered;
    }, [templates, searchQuery, sortBy]);

    const handleDelete = async (id: string) => {
        try {
            await deleteTemplateMutation.mutateAsync(id);
            toast({ title: 'Template deleted successfully' });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Failed to delete template' });
        }
    };

    if (isLoading) {
        return <LoadingSkeleton />;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search templates..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9"
                    />
                </div>
                <TemplateActions 
                    viewType={viewType} 
                    setViewType={setViewType} 
                    sortBy={sortBy} 
                    setSortBy={setSortBy} 
                />
            </div>

            {filteredTemplates.length === 0 ? (
                <div className="text-center py-20 bg-muted/20 rounded-xl border-2 border-dashed">
                    <p className="text-muted-foreground">No templates found.</p>
                </div>
            ) : viewType === 'grid' ? (
                <TemplatesGrid templates={filteredTemplates} onDelete={handleDelete} />
            ) : (
                <TemplatesTable templates={filteredTemplates} onDelete={handleDelete} />
            )}
        </div>
    );
}

function LoadingSkeleton() {
    return (
        <div className="space-y-6">
            <div className="flex justify-between gap-4">
                <Skeleton className="h-10 w-full max-w-md" />
                <Skeleton className="h-10 w-48" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map(i => (
                    <Skeleton key={i} className="h-48 w-full rounded-xl" />
                ))}
            </div>
        </div>
    );
}
