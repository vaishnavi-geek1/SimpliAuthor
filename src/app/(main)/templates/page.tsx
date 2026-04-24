"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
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
  Eye,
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
import { useTemplatesInfinite, useUpdateTemplate, useDeleteTemplate } from "@/features/templates/api/use-templates";
import { useRouter } from 'next/navigation';
import { getLastTrigger, setLastTrigger } from "@/lib/focus-tracker";

// --- SUB-COMPONENTS MOVED OUTSIDE TO PREVENT REMOUNTS ---

const TemplateActions = ({
  template,
  openEditSheet,
  confirmDeleteTemplate
}: {
  template: Template;
  openEditSheet: (t: Template, triggerEl?: HTMLElement | null) => void;
  confirmDeleteTemplate: (t: Template, e?: React.MouseEvent | React.KeyboardEvent) => void;
}) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          ref={triggerRef}
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          aria-label="Template actions"
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10"
          onSelect={(e) => {
            e.preventDefault();
            e.stopPropagation();
            router.push(`/templates/${template.id}`);
          }}
        >
          <Eye className="mr-2 h-4 w-4" />
          Open
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10"
          onSelect={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (triggerRef.current) setLastTrigger(triggerRef.current);
            openEditSheet(template, triggerRef.current);
          }}
        >
          <Pencil className="mr-2 h-4 w-4" />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-destructive focus:text-destructive focus:bg-destructive/10"
          onSelect={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (triggerRef.current) setLastTrigger(triggerRef.current);
            confirmDeleteTemplate(template);
          }}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const TemplatesGrid = ({
  templates,
  router,
  openEditSheet,
  confirmDeleteTemplate
}: {
  templates: Template[];
  router: any;
  openEditSheet: (t: Template, triggerEl?: HTMLElement | null) => void;
  confirmDeleteTemplate: (t: Template) => void;
}) => (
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
        </div>
        <CardFooter className="flex items-center justify-between pt-0 px-6 pb-4">
          <Badge variant="secondary" className="capitalize">
            {template.type}
          </Badge>
          <TemplateActions
            template={template}
            openEditSheet={openEditSheet}
            confirmDeleteTemplate={confirmDeleteTemplate}
          />
        </CardFooter>
      </Card>
    ))}
  </div>
);

const TemplatesTable = ({
  templates,
  router,
  openEditSheet,
  confirmDeleteTemplate
}: {
  templates: Template[];
  router: any;
  openEditSheet: (t: Template, triggerEl?: HTMLElement | null) => void;
  confirmDeleteTemplate: (t: Template) => void;
}) => (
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
            <TemplateActions
              template={template}
              openEditSheet={openEditSheet}
              confirmDeleteTemplate={confirmDeleteTemplate}
            />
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

// --- MAIN PAGE COMPONENT ---

export default function TemplatesPage() {
  const router = useRouter();
  const [view, setView] = useState<"grid" | "table">("grid");
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [templateToEdit, setTemplateToEdit] = useState<Template | null>(null);
  const [templateToDelete, setTemplateToDelete] = useState<Template | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const renameTriggerRef = useRef<HTMLElement | null>(null);
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [authorFilter, setAuthorFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'name_asc' | 'name_desc'>('newest');

  const debouncedSearch = useMemo(() => {
    // We could use a hook here, but simple useMemo/useEffect for debouncing is also fine
    return searchQuery;
  }, [searchQuery]);

  const templatesInfinite = useTemplatesInfinite({
    size: 12,
    query: searchQuery.trim() || undefined,
    authorId: authorFilter !== 'all' ? authorFilter : undefined,
    sortBy: sortOrder
  });

  const isLoading = templatesInfinite.isLoading || (templatesInfinite.isFetching && !templatesInfinite.data);
  const updateTemplateMutation = useUpdateTemplate();
  const deleteTemplateMutation = useDeleteTemplate();

  const templates = useMemo(() => {
    const pages = templatesInfinite.data?.pages ?? [];
    const items = pages.flatMap(p => p.items || []);

    return items.map((t: any) => ({
      id: String(t.id),
      name: String(t.name),
      description: String(t.description || ''),
      type: (t.type as any) === 'course' || (t.type as any) === 'lesson' ? t.type : 'lesson',
      authorId: t.authorId || t.createdBy || undefined,
      createdByName: t.createdByName || (t?.createdByUser ? ([t.createdByUser.firstName, t.createdByUser.lastName].filter(Boolean).join(' ') || t.createdByUser.email) : undefined),
    } as Template));
  }, [templatesInfinite.data]);

  const openEditSheet = (template: Template, triggerEl?: HTMLElement | null) => {
    if (triggerEl) {
      renameTriggerRef.current = triggerEl;
    }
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
    try {
      const res = await updateTemplateMutation.mutateAsync({
        id: templateToEdit.id,
        name: templateToEdit.name,
        description: templateToEdit.description
      });
      toast({ title: "Template Updated", description: (res as any)?.message || "Your changes have been saved." });
      templatesInfinite.refetch();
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
      templatesInfinite.refetch();
    } catch (err: any) {
      toast({ variant: 'destructive', title: 'Delete failed', description: err?.message || 'Unable to delete template' });
    }
  };

  const uniqueAuthors = useMemo(() => {
    const authorsMap = new Map<string, string>();
    templates.forEach(t => {
      const id = String((t as any).authorId || '');
      const name = String((t as any).createdByName || id);
      if (id && name) authorsMap.set(id, name);
    });
    return Array.from(authorsMap.entries()).map(([id, label]) => ({ id, label }));
  }, [templates]);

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
            <Input
              id="search-templates"
              placeholder="Search by name or description"
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <Select value={authorFilter} onValueChange={setAuthorFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="All Authors" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Authors</SelectItem>
              {uniqueAuthors.map(({ id, label }) => (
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
          <Library className="w-16 h-16 text-muted-foreground" />
          <h2 className="text-xl font-semibold mt-4">
            {searchQuery.trim() ? `No results for "${searchQuery}"` : "No Templates Found"}
          </h2>
          <p className="text-muted-foreground mt-2">
            {searchQuery.trim() ? "Try a different keyword or clear filters." : "You can save a course as a template from the courses page."}
          </p>
        </div>
      ) : view === "grid" ? (
        <TemplatesGrid
          templates={templates}
          router={router}
          openEditSheet={openEditSheet}
          confirmDeleteTemplate={confirmDeleteTemplate}
        />
      ) : (
        <TemplatesTable
          templates={templates}
          router={router}
          openEditSheet={openEditSheet}
          confirmDeleteTemplate={confirmDeleteTemplate}
        />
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

      <Sheet open={isSheetOpen} onOpenChange={(open) => { if (!open) closeSheet(); }}>
        <SheetContent
          className="sm:max-w-lg"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            const focusTarget = renameTriggerRef.current || getLastTrigger();
            if (focusTarget && document.body.contains(focusTarget)) {
              focusTarget.focus();
            }
          }}
        >
          <SheetHeader>
            <SheetTitle>Edit Template</SheetTitle>
            <SheetDescription>
              Update the name and description for this template.
            </SheetDescription>
          </SheetHeader>
          <form
            onSubmit={handleUpdateTemplate}
            onKeyDown={(e) => {
              // Avoid accidental submit/close when users press Enter while tabbing through fields.
              if (e.key !== "Enter") return;
              const target = e.target as HTMLElement;
              const isTextarea = target.tagName === "TEXTAREA";
              const isSubmitButton =
                target.tagName === "BUTTON" &&
                (target as HTMLButtonElement).type === "submit";
              if (!isTextarea && !isSubmitButton) {
                e.preventDefault();
              }
            }}
            className="grid gap-6 py-6"
          >
            <div className="grid items-center gap-2">
              <Label htmlFor="template-name">Name</Label>
              <Input
                id="template-name"
                value={templateToEdit?.name || ""}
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
