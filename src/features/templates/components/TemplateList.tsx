"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { 
  LayoutGrid, 
  List, 
  Search, 
  FilePlus 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Template } from "@/types/course";
import { useLessonTemplates } from "../api/use-lesson-templates";
import { useDebounce } from "@/hooks/use-debounce";
import { TemplateCard } from "./TemplateCard";
import { TemplateTable } from "./TemplateTable";
import { TemplateEditSheet } from "./TemplateEditSheet";
import { TemplateDeleteDialog } from "./TemplateDeleteDialog";

type ViewType = 'grid' | 'table';

export function TemplateList() {
  const [view, setView] = useState<ViewType>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [authorFilter, setAuthorFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'name_asc' | 'name_desc'>('newest');
  
  const [templateToEdit, setTemplateToEdit] = useState<Template | null>(null);
  const [templateToDelete, setTemplateToDelete] = useState<Template | null>(null);

  const debouncedSearch = useDebounce(searchQuery, 300);

  const { data: lessonTemplatesData, isLoading } = useLessonTemplates({
    query: (debouncedSearch || '').trim() || undefined,
    authorId: authorFilter !== 'all' ? authorFilter : undefined,
    sortBy: sortOrder,
  });

  const templates: Template[] = useMemo(() => {
    const items = Array.isArray(lessonTemplatesData) ? lessonTemplatesData : [];

    // Client-side fallback filtering/sorting
    const search = (debouncedSearch || '').trim().toLowerCase();
    const filtered = items.filter((t: any) => {
      const matchesSearch = !search ||
        (t?.title || '').toLowerCase().includes(search) ||
        (t?.description || '').toLowerCase().includes(search);
      const authorIdApi = t?.createdByUser?.userId || t?.createdBy || undefined;
      const matchesAuthor = authorFilter === 'all' || (!!authorIdApi && authorIdApi === authorFilter);
      return matchesSearch && matchesAuthor;
    });

    const sorted = [...filtered].sort((a: any, b: any) => {
      if (sortOrder === 'newest' || sortOrder === 'oldest') {
        const aTime = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
        return sortOrder === 'newest' ? bTime - aTime : aTime - bTime;
      }
      const aName = (a?.title || '').toLowerCase();
      const bName = (b?.title || '').toLowerCase();
      return sortOrder === 'name_asc' ? aName.localeCompare(bName) : bName.localeCompare(aName);
    });

    return sorted.map((t: any) => ({
      id: t.id,
      name: t.title,
      description: t.description || '',
      type: 'lesson',
      blockCount: t.blockCount,
    }));
  }, [lessonTemplatesData, debouncedSearch, authorFilter, sortOrder]);

  const authors = useMemo(() => {
    const data = Array.isArray(lessonTemplatesData) ? lessonTemplatesData : [];
    const pairs = new Map<string, string>();
    data.forEach((t: any) => {
      const id = t?.createdByUser?.userId || t?.createdBy || undefined;
      if (!id) return;
      const label = t?.createdByUser
        ? ([t.createdByUser.firstName, t.createdByUser.lastName].filter(Boolean).join(' ') || t.createdByUser.email || id)
        : id;
      if (!pairs.has(id)) pairs.set(id, label);
    });
    return Array.from(pairs.entries());
  }, [lessonTemplatesData]);

  const LoadingSkeleton = () => (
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
  );

  return (
    <div className="container-fluid mx-auto p-4 md:p-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Lesson Templates ({templates.length})</h1>
          <div className="flex items-center gap-1 rounded-md p-1">
            <Button 
              aria-label="Grid view" 
              variant={view === 'grid' ? 'secondary' : 'ghost'} 
              size="sm" 
              onClick={() => setView('grid')} 
              className="h-10 px-3"
            >
              <LayoutGrid />
            </Button>
            <Button 
              aria-label="List view" 
              variant={view === 'table' ? 'secondary' : 'outline'} 
              size="sm" 
              onClick={() => setView('table')} 
              className="h-10 px-3"
            >
              <List />
            </Button>
          </div>
        </div>
        
        <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center gap-2 w-full mt-4">
          <div className="relative flex-1 min-w-[220px] max-w-[420px]">
            <Input
              id="search-templates"
              name="search"
              aria-label="Search by name or description"
              placeholder="Search by name or description"
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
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

          <Select value={sortOrder} onValueChange={(v) => setSortOrder(v as any)}>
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

      {isLoading ? (
        <LoadingSkeleton />
      ) : templates.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
          <FilePlus className="w-16 h-16 text-muted-foreground" />
          {debouncedSearch?.trim() ? (
            <>
              <h2 className="text-xl font-semibold mt-4">No results for "{debouncedSearch}"</h2>
              <p className="text-muted-foreground mt-2">Try a different keyword or clear filters.</p>
            </>
          ) : (
            <>
              <h2 className="text-xl font-semibold mt-4">No Lesson Templates Found</h2>
              <p className="text-muted-foreground mt-2">
                You can save a lesson as a template from any course detail page.
              </p>
            </>
          )}
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {templates.map((template) => (
            <TemplateCard 
              key={template.id} 
              template={template} 
              onEdit={setTemplateToEdit} 
              onDelete={setTemplateToDelete} 
            />
          ))}
        </div>
      ) : (
        <TemplateTable 
          templates={templates} 
          onEdit={setTemplateToEdit} 
          onDelete={setTemplateToDelete} 
        />
      )}

      <TemplateEditSheet 
        template={templateToEdit} 
        isOpen={!!templateToEdit} 
        onClose={() => setTemplateToEdit(null)} 
      />

      <TemplateDeleteDialog 
        template={templateToDelete} 
        onClose={() => setTemplateToDelete(null)} 
      />
    </div>
  );
}
