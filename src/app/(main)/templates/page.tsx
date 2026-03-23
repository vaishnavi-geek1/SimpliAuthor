"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search } from 'lucide-react';
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  LayoutGrid,
  List,
  MoreHorizontal,
  Trash2,
  AlertTriangle,
  Library,
  Pencil,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Template } from "@/types/course";
import { useTemplatesInfinite, useUpdateTemplate, useDeleteTemplate } from "@/hooks/use-templates";
import { useRouter } from 'next/navigation';
import { setLastTrigger } from "@/lib/focus-tracker";

type ViewType = "grid" | "table";

export default function TemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [view, setView] = useState<ViewType>("grid");
  const [loading, setLoading] = useState(true);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [templateToEdit, setTemplateToEdit] = useState<Template | null>(null);
  const [templateToDelete, setTemplateToDelete] = useState<Template | null>(
    null
  );
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [authorFilter, setAuthorFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'name_asc' | 'name_desc'>('newest');

  function useDebouncedValue<T>(value: T, delayMs: number) {
    const [debounced, setDebounced] = useState<T>(value);
    useEffect(() => {
      const handle = setTimeout(() => setDebounced(value), delayMs);
      return () => clearTimeout(handle);
    }, [value, delayMs]);
    return debounced;
  }
  const debouncedSearch = useDebouncedValue(searchQuery, 300);

  const templatesInfinite = useTemplatesInfinite({ size: 12, query: (debouncedSearch || '').trim() || undefined, authorId: authorFilter !== 'all' ? authorFilter : undefined, sortBy: sortOrder });
  const isLoading = templatesInfinite.isLoading || templatesInfinite.isFetching && !(templatesInfinite.data);
  const updateTemplateMutation = useUpdateTemplate();
  const deleteTemplateMutation = useDeleteTemplate();

  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const pages = templatesInfinite.data?.pages ?? [];
      const items = pages.flatMap(p => p.items || []);

      // Client-side fallback filter + sort to ensure UI respects controls even if API ignores params
      const search = (debouncedSearch || '').trim().toLowerCase();
      const filtered = items.filter((t: any) => {
        const matchesSearch = !search ||
          (t?.name || '').toLowerCase().includes(search) ||
          (t?.description || '').toLowerCase().includes(search);
        const apiAuthorId = t?.authorId || t?.createdBy || t?.createdByUser?.userId || t?.createdByUserId || undefined;
        const matchesAuthor = authorFilter === 'all' || (!!apiAuthorId && apiAuthorId === authorFilter);
        return matchesSearch && matchesAuthor;
      });

      const sorted = [...filtered].sort((a: any, b: any) => {
        if (sortOrder === 'newest' || sortOrder === 'oldest') {
          const aTime = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
          const bTime = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
          return sortOrder === 'newest' ? bTime - aTime : aTime - bTime;
        }
        const aName = (a?.name || '').toLowerCase();
        const bName = (b?.name || '').toLowerCase();
        return sortOrder === 'name_asc' ? aName.localeCompare(bName) : bName.localeCompare(aName);
      });

      const mapped: Template[] = sorted.map((t: any) => ({
        id: String(t.id),
        name: String(t.name),
        description: String(t.description || ''),
        type: (t.type as any) === 'course' || (t.type as any) === 'lesson' ? t.type : 'lesson',
        // carry author fields for dropdown derivation
        // @ts-ignore
        createdByUserId: t.createdByUserId || t?.createdByUser?.userId || t?.createdBy,
        // @ts-ignore
        createdByName: t.createdByName || (t?.createdByUser ? ([t.createdByUser.firstName, t.createdByUser.lastName].filter(Boolean).join(' ') || t.createdByUser.email) : undefined),
        // @ts-ignore
        authorId: t.authorId || t.createdBy || undefined,
      }));
      setTemplates(mapped);
    } finally {
      setLoading(false);
    }
  }, [templatesInfinite.data, debouncedSearch, authorFilter, sortOrder]);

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
  };

  const handleUpdateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateToEdit) return;
    try {
      const res = await updateTemplateMutation.mutateAsync({ id: templateToEdit.id, name: templateToEdit.name, description: templateToEdit.description });
      toast({ title: "Template Updated", description: (res as any)?.message || "Your changes have been saved." });
      fetchTemplates();
      closeSheet();
    } catch (err: any) {
      toast({ variant: 'destructive', title: 'Update failed', description: err?.message || 'Unable to update template' });
    }
  };

  const confirmDeleteTemplate = (template: Template) => {
    setTemplateToDelete(template);
  };

  const handleDeleteTemplate = async () => {
    if (!templateToDelete) return;
    try {
      await deleteTemplateMutation.mutateAsync(templateToDelete.id);
      toast({ title: "Template Deleted", description: `"${templateToDelete.name}" has been permanently deleted.` });
      setTemplateToDelete(null);
      fetchTemplates();
    } catch (err: any) {
      toast({ variant: 'destructive', title: 'Delete failed', description: err?.message || 'Unable to delete template' });
    }
  };

  const TemplateActions = ({ template }: { template: Template }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={(e) => e.stopPropagation()}
          aria-label="Template actions"
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setLastTrigger(e.currentTarget as HTMLElement);
            openEditSheet(template);
          }}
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
              // Only navigate when clicks are not coming from action controls
              if (e.defaultPrevented) return;
              router.push(`/templates/${template.id}`);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                router.push(`/templates/${template.id}`);
              }
            }}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="truncate">{template.name}</CardTitle>
              </div>
              <CardDescription className="line-clamp-2 mt-1">
                {template.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex items-start justify-between flex-grow">
              <Badge variant="secondary" className="capitalize">
                {template.type}
              </Badge>
              <TemplateActions template={template} />
            </CardContent>
          </div>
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
          <TableHead>Type</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {templates.map((template) => (
          <TableRow key={template.id}>
            <TableCell className="font-medium cursor-pointer" onClick={() => router.push(`/templates/${template.id}`)}>{template.name}</TableCell>
            <TableCell className="max-w-sm truncate cursor-pointer" onClick={() => router.push(`/templates/${template.id}`)}>
              {template.description}
            </TableCell>
            <TableCell>
              <Badge variant="secondary" className="capitalize">
                {template.type}
              </Badge>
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
          <h1 className="text-3xl font-bold">Course Templates ({templates.length})</h1>
          <div className="flex items-center gap-1 rounded-md p-1">
            <Button
              variant={view === "grid" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setView("grid")}
              className="h-10 px-3"
              aria-label="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={view === "table" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setView("table")}
              className="h-10 px-3"
              aria-label="Table view"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center gap-2 w-full mt-4">
          <div className="relative flex-1 min-w-[220px] max-w-[420px]">
            <label htmlFor="search-templates" className="sr-only">Search Templates</label>
            <Input id="search-templates" name="search" placeholder="Search by name or description" className="pl-8" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <Select value={authorFilter} onValueChange={setAuthorFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="All Authors" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Authors</SelectItem>
              {Array.from(new Map(templates.map(t => [String((t as any).authorId || ''), String((t as any).createdByName || (t as any).authorId || '')])).entries())
                .filter(([id, label]) => id && label)
                .map(([id, label]) => (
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

      {loading || isLoading ? (
        <LoadingSkeleton />
      ) : templates.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
          <Library className="w-16 h-16 text-muted-foreground" />
          {debouncedSearch?.trim() ? (
            <>
              <h2 className="text-xl font-semibold mt-4">No results for "{debouncedSearch}"</h2>
              <p className="text-muted-foreground mt-2">Try a different keyword or clear filters.</p>
            </>
          ) : (
            <>
              <h2 className="text-xl font-semibold mt-4">No Templates Found</h2>
              <p className="text-muted-foreground mt-2">
                You can save a course as a template from the courses page.
              </p>
            </>
          )}
        </div>
      ) : view === "grid" ? (
        <TemplatesGrid />
      ) : (
        <TemplatesTable />
      )}

      {templates.length > 0 && templatesInfinite.hasNextPage && (
        <div className="flex justify-center mt-8">
          <Button
            variant="outline"
            onClick={() => templatesInfinite.fetchNextPage()}
            disabled={templatesInfinite.isFetchingNextPage}
          >
            {templatesInfinite.isFetchingNextPage ? 'Loading…' : 'Load More'}
          </Button>
        </div>
      )}

      <Sheet open={isSheetOpen} onOpenChange={closeSheet}>
        <SheetContent className="sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>Edit Template</SheetTitle>
            <SheetDescription>
              Update the name and description for this template.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleUpdateTemplate} className="grid gap-6 py-6">
            <div className="grid items-center gap-2">
              <Label htmlFor="template-name">Name</Label>
              <Input
                id="template-name"
                value={templateToEdit?.name || ""}
                onChange={(e) =>
                  setTemplateToEdit(
                    (prev) => prev && { ...prev, name: e.target.value }
                  )
                }
                required
              />
            </div>
            <div className="grid items-start gap-2">
              <Label htmlFor="template-description">Description</Label>
              <Textarea
                id="template-description"
                value={templateToEdit?.description || ""}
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
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      <AlertDialog
        open={!!templateToDelete}
        onOpenChange={() => setTemplateToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="text-destructive" /> Are you absolutely
              sure?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              template
              <strong className="px-1">"{templateToDelete?.name}"</strong>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setTemplateToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDeleteTemplate}
            >
              Delete Forever
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
