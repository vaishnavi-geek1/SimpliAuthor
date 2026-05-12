'use client';

import { useState, useMemo } from 'react';
import { useTemplates, useDeleteTemplate, useUpdateTemplate } from '@/features/templates/api/use-templates';
import { Template } from '@/types/course';
import { Input } from '@/components/ui/input';
import { 
    Search, 
    LayoutGrid, 
    List as ListIcon,
    FilePlus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from "@/components/ui/select";
import TemplatesGrid from '@/features/templates/components/list/templates-grid';
import TemplatesTable from '@/features/templates/components/list/templates-table';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { useDebounce } from "@/hooks/use-debounce";

export default function TemplatesListContainer() {
    const [searchQuery, setSearchQuery] = useState('');
    const [viewType, setViewType] = useState<'grid' | 'table'>('grid');
    const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name_asc' | 'name_desc'>('newest');
    const [authorFilter, setAuthorFilter] = useState<string>('all');

    const debouncedSearch = useDebounce(searchQuery, 300);

    const { data: templates, isLoading } = useTemplates({
        query: (debouncedSearch || '').trim() || undefined,
        authorId: authorFilter !== 'all' ? authorFilter : undefined,
        sortBy: sortBy,
    });

    const deleteTemplateMutation = useDeleteTemplate();
    const updateTemplateMutation = useUpdateTemplate();
    const { toast } = useToast();

    const filteredTemplates = useMemo(() => {
        const items = templates?.items || [];
        
        let filtered = [...items] as unknown as Template[];
        
        // Client-side fallback filtering
        const search = (debouncedSearch || '').trim().toLowerCase();
        if (search) {
            filtered = filtered.filter(t => 
                t.name.toLowerCase().includes(search) ||
                (t.description && t.description.toLowerCase().includes(search))
            );
        }

        if (authorFilter !== 'all') {
            filtered = filtered.filter(t => t.authorId === authorFilter || t.createdByUserId === authorFilter);
        }

        if (sortBy === 'name_asc') {
            filtered.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortBy === 'name_desc') {
            filtered.sort((a, b) => b.name.localeCompare(a.name));
        } else if (sortBy === 'oldest') {
            filtered.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
        } else {
            filtered.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        }

        return filtered;
    }, [templates, debouncedSearch, sortBy, authorFilter]);

    const authors = useMemo(() => {
        const items = templates?.items || [];
        const pairs = new Map<string, string>();
        items.forEach((t: any) => {
            const id = t.createdByUserId || t.authorId;
            if (!id) return;
            const label = t.createdByName || id;
            if (!pairs.has(id)) pairs.set(id, label);
        });
        return Array.from(pairs.entries());
    }, [templates]);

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
        <div className="container-fluid mx-auto p-4 md:p-8">
            <div className="mb-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold">
                        Course Templates ({templates?.total || 0})
                    </h1>
                    <div className="flex items-center gap-1 rounded-md p-1">
                        <Button
                            variant={viewType === 'grid' ? 'secondary' : 'ghost'}
                            size="sm"
                            className="h-10 px-3"
                            onClick={() => setViewType('grid')}
                        >
                            <LayoutGrid className="h-4 w-4" />
                        </Button>
                        <Button
                            variant={viewType === 'table' ? 'secondary' : 'outline'}
                            size="sm"
                            className="h-10 px-3"
                            onClick={() => setViewType('table')}
                        >
                            <ListIcon className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center gap-2 w-full mt-4">
                    <div className="relative flex-1 min-w-[220px] max-w-[420px]">
                        <Input
                            placeholder="Search by name or description"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-8"
                        />
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    </div>

                    <Select value={authorFilter} onValueChange={setAuthorFilter}>
                        <SelectTrigger className="w-[160px]">
                            <SelectValue placeholder="All Authors" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Authors</SelectItem>
                            {authors.map(([id, label]) => (
                                <SelectItem key={id} value={id}>{label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
                        <SelectTrigger className="w-[160px]">
                            <SelectValue placeholder="Sort" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest">Newest to Oldest</SelectItem>
                            <SelectItem value="oldest">Oldest to Newest</SelectItem>
                            <SelectItem value="name_asc">Name A → Z</SelectItem>
                            <SelectItem value="name_desc">Name Z → A</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {filteredTemplates.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                    <FilePlus className="w-16 h-16 text-muted-foreground" />
                    {debouncedSearch?.trim() ? (
                        <>
                            <h2 className="text-xl font-semibold mt-4">No results for "{debouncedSearch}"</h2>
                            <p className="text-muted-foreground mt-2">Try a different keyword or clear filters.</p>
                        </>
                    ) : (
                        <>
                            <h2 className="text-xl font-semibold mt-4">No Course Templates Found</h2>
                            <p className="text-muted-foreground mt-2">
                                Start by creating a new course template.
                            </p>
                        </>
                    )}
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
        <div className="container-fluid mx-auto p-4 md:p-8">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                    <Card key={i}>
                        <CardHeader>
                            <Skeleton className="h-6 w-3/4" />
                            <Skeleton className="h-4 w-full mt-2" />
                            <Skeleton className="h-4 w-5/6 mt-1" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-6 w-20" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
