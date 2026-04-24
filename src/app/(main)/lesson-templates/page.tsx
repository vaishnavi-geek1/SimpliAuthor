
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Template } from '@/types/course';
import { useLessonTemplates, useUpdateLessonTemplate, useDeleteLessonTemplate } from '@/features/courses/api/use-lessons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
// Input already imported above
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { LayoutGrid, List, MoreHorizontal, Trash2, AlertTriangle, Library, Pencil, FilePlus, Eye } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Badge, badgeVariants } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type ViewType = 'grid' | 'table';

export default function LessonTemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [view, setView] = useState<ViewType>('grid');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [authorFilter, setAuthorFilter] = useState<string>('all'); // stores authorId or 'all'
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'name_asc' | 'name_desc'>('newest');
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [templateToEdit, setTemplateToEdit] = useState<Template | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [templateToDelete, setTemplateToDelete] = useState<Template | null>(null);
  const { toast } = useToast();
  // Debounce search to limit API calls
  function useDebouncedValue<T>(value: T, delayMs: number) {
    const [debounced, setDebounced] = useState<T>(value);
    useEffect(() => {
      const handle = setTimeout(() => setDebounced(value), delayMs);
      return () => clearTimeout(handle);
    }, [value, delayMs]);
    return debounced;
  }
  const debouncedSearch = useDebouncedValue(searchQuery, 300);

  const lessonTemplatesQuery = useLessonTemplates({
    query: (debouncedSearch || '').trim() || undefined,
    authorId: authorFilter !== 'all' ? authorFilter : undefined,
    sortBy: sortOrder,
  });
  const updateLessonTemplate = useUpdateLessonTemplate();
  const deleteLessonTemplate = useDeleteLessonTemplate();

  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    const items = Array.isArray(lessonTemplatesQuery.data) ? lessonTemplatesQuery.data : [];

    // Client-side fallback filtering/sorting to mirror User Management behavior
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

    const mapped: Template[] = sorted.map((t: any) => ({
      id: t.id,
      name: t.title,
      description: t.description || '',
      type: 'lesson',
      blockCount: t.blockCount,
    }));

    setTemplates(mapped);
    setLoading(lessonTemplatesQuery.isLoading);
  }, [lessonTemplatesQuery.data, lessonTemplatesQuery.isLoading, debouncedSearch, authorFilter, sortOrder]);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const openEditSheet = (template: Template) => {
    setTemplateToEdit(template);
    setIsSheetOpen(true);
  };

  const closeSheet = () => {
    setIsSheetOpen(false);
    setTemplateToEdit(null);
    setNameError(null);
  };

  const handleUpdateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateToEdit) return;

    setNameError(null);
    if (!templateToEdit.name.trim()) {
      setNameError("Name is required");
      return;
    }

    // Debug: Log the template data to check ID
    //  console.log('Template to edit:', templateToEdit);
    //  console.log('Template ID:', templateToEdit.id);
    //  console.log('Template ID type:', typeof templateToEdit.id);
    //  console.log('Template ID length:', templateToEdit.id?.length);

    if (!templateToEdit.id) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Template ID is missing. Please refresh the page and try again.'
      });
      return;
    }

    if (templateToEdit.id === 'undefined' || templateToEdit.id === 'null') {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Template ID is invalid. Please refresh the page and try again.'
      });
      return;
    }

    try {
      await updateLessonTemplate.mutateAsync({
        lessonId: templateToEdit.id,
        title: templateToEdit.name,
      });
      toast({ title: 'Template Updated', description: 'Your changes have been saved.' });
      closeSheet();
    } catch (error: any) {
      console.error('Update error:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to update template. Please try again.';
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: errorMessage
      });
    }
  };

  const confirmDeleteTemplate = (template: Template) => {
    setTemplateToDelete(template);
  };

  const handleDeleteTemplate = async () => {
    if (!templateToDelete) return;

    // Prevent deletion of built-in templates
    if (['template-standard', 'template-video', 'template-quiz'].includes(templateToDelete.id)) {
      toast({ variant: 'destructive', title: 'Deletion Failed', description: 'Built-in templates cannot be deleted.' });
      setTemplateToDelete(null);
      return;
    }

    // Debug: Log the template data to check ID
    // console.log('Template to delete:', templateToDelete);
    //  console.log('Template ID:', templateToDelete.id);
    //  console.log('Template ID type:', typeof templateToDelete.id);
    //  console.log('Template ID length:', templateToDelete.id?.length);

    if (!templateToDelete.id) {
      toast({
        variant: 'destructive',
        title: 'Deletion Failed',
        description: 'Template ID is missing. Please refresh the page and try again.'
      });
      return;
    }

    if (templateToDelete.id === 'undefined' || templateToDelete.id === 'null') {
      toast({
        variant: 'destructive',
        title: 'Deletion Failed',
        description: 'Template ID is invalid. Please refresh the page and try again.'
      });
      return;
    }

    try {
      await deleteLessonTemplate.mutateAsync(templateToDelete.id);
      toast({
        title: 'Template Deleted',
        description: `"${templateToDelete.name}" has been permanently deleted.`,
      });
      setTemplateToDelete(null);
    } catch (error: any) {
      console.error('Delete error:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to delete template. Please try again.';
      toast({
        variant: 'destructive',
        title: 'Deletion Failed',
        description: errorMessage
      });
    }
  };

  const TemplateActions = ({ template }: { template: Template }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button aria-label="Actions" variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.stopPropagation()}>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            router.push(`/lesson-templates/editor/${template.id}`);
          }}
          className="text-black focus:text-black focus:bg-black/10"
        >
          <Eye className="mr-2 h-4 w-4" />
          Open
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            openEditSheet(template);
          }}
          className="text-black focus:text-black focus:bg-black/10"
        >
          <Pencil className="mr-2 h-4 w-4" />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-destructive focus:text-destructive focus:bg-destructive/10"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            confirmDeleteTemplate(template);
          }}
          disabled={['template-standard', 'template-video', 'template-quiz'].includes(template.id)}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>

      </DropdownMenuContent>
    </DropdownMenu>
  );

  const TemplatesGrid = () => (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {templates.map((template) => (
        <Card
          key={template.id}
          className="flex flex-col hover:shadow-md transition-shadow transform transition-transform duration-300 hover:scale-105 hover:shadow-xl"
        >
          <div
            className="flex-grow cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-t-lg"
            tabIndex={0}
            role="button"
            aria-label={`View details for ${template.name}`}
            onClick={(e) => {
              if (e.defaultPrevented) return;
              router.push(`/lesson-templates/editor/${template.id}`);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                router.push(`/lesson-templates/editor/${template.id}`);
              }
            }}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="truncate">{template.name}</CardTitle>
              </div>
              <CardDescription className="line-clamp-2 mt-1">{template.description}</CardDescription>
            </CardHeader>
          </div>
          <CardFooter className="flex items-center justify-between pt-0 px-6 pb-4">
            <button
              type="button"
              className={cn(
                badgeVariants({ variant: "secondary" }),
                "capitalize cursor-default",
              )}
              aria-label={`${template.blockCount || 0} blocks`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              {template.blockCount || 0} Blocks
            </button>
            <TemplateActions template={template} />
          </CardFooter>
        </Card>
      ))}
    </div>
  );

  const TemplatesTable = () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Description</TableHead>
          <TableHead>Blocks</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {templates.map((template) => (
          <TableRow
            key={template.id}
            className="cursor-pointer hover:bg-muted/50"
            onClick={(e) => {
              // Only navigate when clicks are not coming from action controls
              if (e.defaultPrevented) return;
              router.push(`/lesson-templates/editor/${template.id}`);
            }}
          >
            <TableCell className="font-medium">{template.name}</TableCell>
            <TableCell className="max-w-sm truncate">{template.description}</TableCell>
            <TableCell>
              <button
                type="button"
                className={cn(
                  badgeVariants({ variant: "secondary" }),
                  "capitalize cursor-default",
                )}
                aria-label={`${template.blockCount || 0} blocks`}
                onClick={(e) => {
                  // Prevent triggering row navigation.
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                {template.blockCount || 0}
              </button>
            </TableCell>
            <TableCell className="text-right">
              <TemplateActions template={template} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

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
          {/* View toggle */}
          <div className="flex items-center gap-1 rounded-md p-1">
            <Button aria-label="Grid view" variant={view === 'grid' ? 'secondary' : 'ghost'} size="sm" onClick={() => setView('grid')} className="h-10 px-3"><LayoutGrid /></Button>
            <Button aria-label="List view" variant={view === 'table' ? 'secondary' : 'outline'} size="sm" onClick={() => setView('table')} className="h-10 px-3"><List /></Button>
          </div>
        </div>
        <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center gap-2 w-full mt-4">
          {/* Search */}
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
          {/* Authors */}
          <Select value={authorFilter} onValueChange={setAuthorFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="All Authors" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Authors</SelectItem>
              {(() => {
                const data = Array.isArray(lessonTemplatesQuery.data) ? lessonTemplatesQuery.data : [];
                const pairs = new Map<string, string>();
                data.forEach((t: any) => {
                  const id = t?.createdByUser?.userId || t?.createdBy || undefined;
                  if (!id) return;
                  const label = t?.createdByUser
                    ? ([t.createdByUser.firstName, t.createdByUser.lastName].filter(Boolean).join(' ') || t.createdByUser.email || id)
                    : id;
                  if (!pairs.has(id)) pairs.set(id, label);
                });
                return Array.from(pairs.entries()).map(([id, label]) => (
                  <SelectItem key={id} value={id}>{label}</SelectItem>
                ));
              })()}
            </SelectContent>
          </Select>
          {/* Sort */}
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

      {loading ? (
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
        <TemplatesGrid />
      ) : (
        <TemplatesTable />
      )}

      <Sheet open={isSheetOpen} onOpenChange={closeSheet}>
        <SheetContent className="sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>Edit Template</SheetTitle>
            <SheetDescription>Update the name and description for this template.</SheetDescription>
          </SheetHeader>
          <form onSubmit={handleUpdateTemplate} className="grid gap-6 py-6">
            <div className="grid items-center gap-2">
              <Label htmlFor="template-name">Name</Label>
              <Input
                id="template-name"
                value={templateToEdit?.name || ''}
                onChange={(e) => {
                  setTemplateToEdit(
                    (prev) => prev && { ...prev, name: e.target.value }
                  );
                  if (nameError) setNameError(null);
                }}
                maxLength={255}
                aria-invalid={!!nameError}
                aria-describedby={nameError ? "name-error" : undefined}
                className={nameError ? "border-destructive focus-visible:ring-destructive" : ""}
              />
              {nameError && (
                <p id="name-error" className="text-sm text-red-700 font-semibold mt-1" role="alert">
                  {nameError}
                </p>
              )}
            </div>
            <div className="grid items-start gap-2">
              <Label htmlFor="template-description">Description</Label>
              <Textarea
                id="template-description"
                value={templateToEdit?.description || ''}
                onChange={(e) =>
                  setTemplateToEdit(
                    (prev) => prev && { ...prev, description: e.target.value }
                  )
                }
                rows={3}
              />
            </div>
            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="outline" type="button" onClick={closeSheet}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateLessonTemplate.isPending}>
                {updateLessonTemplate.isPending ? 'Saving ...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!templateToDelete} onOpenChange={() => setTemplateToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="text-destructive" /> Are you absolutely sure?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the template
              <strong className="px-1">"{templateToDelete?.name}"</strong>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setTemplateToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDeleteTemplate}
              disabled={deleteLessonTemplate.isPending}
            >
              {deleteLessonTemplate.isPending ? 'Deleting ...' : 'Delete Forever'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
