'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Lesson, Module } from '@/types/course';
import { useToast } from '@/hooks/use-toast';
import {
    useTemplateById,
} from '@/features/templates/api/use-templates';
import {
    useTemplateModulesByTemplate,
    useCreateTemplateModule,
    useUpdateTemplateModule,
    useDeleteTemplateModule,
} from '@/features/templates/api/use-template-modules';
import {
    useTemplateLessonsByModules,
    useCreateTemplateLesson,
    useDeleteTemplateLesson,
} from '@/features/templates/api/use-template-lessons';
import TemplateDetailHeader from './template-detail-header';
import TemplateModuleList from './template-module-list';
import TemplateActionSheet, { SheetType } from './template-action-sheet';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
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
} from "@/components/ui/alert-dialog";

type PopulatedModule = Omit<Module, "lessons"> & { lessons: Lesson[] };

interface TemplateDetailContainerProps {
    templateId: string;
}

export default function TemplateDetailContainer({ templateId }: TemplateDetailContainerProps) {
    const router = useRouter();
    const { toast } = useToast();

    // Queries
    const { data: template, isLoading: templateLoading } = useTemplateById(templateId);
    const { data: apiModules, isLoading: modulesLoading } = useTemplateModulesByTemplate(templateId);
    
    const moduleIds = useMemo(() => (apiModules || []).map((m: any) => m.id as string), [apiModules]);
    const lessonsQueries = useTemplateLessonsByModules(moduleIds as any);

    // Mutations
    const createModuleMutation = useCreateTemplateModule();
    const updateModuleMutation = useUpdateTemplateModule();
    const deleteModuleMutation = useDeleteTemplateModule();
    const createLessonMutation = useCreateTemplateLesson();
    const deleteLessonMutation = useDeleteTemplateLesson();

    // State
    const [sheetState, setSheetState] = useState<{
        open: boolean;
        type: SheetType | null;
        moduleId?: string;
        initialTitle?: string;
    }>({ open: false, type: null });

    const [itemToDelete, setItemToDelete] = useState<{
        type: 'module' | 'lesson';
        id: string;
        title: string;
    } | null>(null);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const modules = useMemo<PopulatedModule[]>(() => {
        if (!apiModules || apiModules.length === 0) return [];
        return (apiModules as any[]).map((m, idx) => {
            const lessonsResult: any = (lessonsQueries as any)[idx];
            const lessons = (lessonsResult?.data || []).map((l: any) => ({
                id: l.id,
                moduleId: m.id,
                title: l.title,
                orderIndex: l.orderIndex,
                blocks: l.blocks || [],
            })) as Lesson[];
            return {
                id: m.id,
                courseId: "",
                templateId: m.templateId,
                title: m.title,
                orderIndex: m.orderIndex,
                lessons,
            } as PopulatedModule;
        });
    }, [apiModules, lessonsQueries]);

    const isLoading = templateLoading || modulesLoading || lessonsQueries.some(q => q.isLoading);

    const handleSheetSubmit = async ({ title, mode }: { title: string, mode: string }) => {
        setIsSubmitting(true);
        try {
            if (sheetState.type === 'add-module') {
                const nextIndex = (apiModules?.length || 0) > 0 
                    ? Math.max(...apiModules!.map((m: any) => m.orderIndex || 0)) + 1 
                    : 0;
                
                await createModuleMutation.mutateAsync({
                    templateId,
                    payload: {
                        title,
                        description: "",
                        templateId,
                        orderIndex: nextIndex,
                        status: "DRAFT",
                    }
                });
                toast({ title: "Module Added", description: `"${title}" has been added.` });
            } else if (sheetState.type === 'edit-module' && sheetState.moduleId) {
                await updateModuleMutation.mutateAsync({
                    id: sheetState.moduleId,
                    payload: { title } as any,
                });
                toast({ title: "Module Updated", description: "The module has been renamed." });
            } else if (sheetState.type === 'add-lesson' && sheetState.moduleId) {
                const targetModule = modules.find(m => m.id === sheetState.moduleId);
                const nextIndex = (targetModule?.lessons.length || 0) > 0
                    ? Math.max(...targetModule!.lessons.map((l: any) => l.orderIndex || 0)) + 1
                    : 0;

                await createLessonMutation.mutateAsync({
                    moduleId: sheetState.moduleId,
                    payload: {
                        title,
                        description: "",
                        moduleId: sheetState.moduleId,
                        orderIndex: nextIndex,
                        status: "DRAFT",
                    }
                });
                toast({ title: "Lesson Added", description: `"${title}" has been added.` });
            }
            setSheetState({ open: false, type: null });
        } catch (error) {
            toast({ variant: "destructive", title: "Operation Failed", description: "Something went wrong." });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!itemToDelete) return;
        setIsDeleting(true);
        try {
            if (itemToDelete.type === 'module') {
                await deleteModuleMutation.mutateAsync(itemToDelete.id);
                toast({ title: "Module Deleted" });
            } else {
                await deleteLessonMutation.mutateAsync(itemToDelete.id);
                toast({ title: "Lesson Deleted" });
            }
            setItemToDelete(null);
        } catch (error) {
            toast({ variant: "destructive", title: "Delete Failed" });
        } finally {
            setIsDeleting(false);
        }
    };

    if (isLoading) return <LoadingSkeleton />;

    if (!template) return <div className="text-center py-20">Template not found.</div>;

    return (
        <div className="container-fluid mx-auto p-4 md:p-8">
            <div className="mb-6">
                <Button asChild variant="outline" size="sm">
                    <Link href="/templates">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Templates
                    </Link>
                </Button>
            </div>

            <TemplateDetailHeader 
                template={template as any} 
                languageDisplayName={template.language === 'en' ? 'English' : template.language === 'es' ? 'Spanish' : template.language} 
            />

            <div className="flex flex-wrap md:flex-nowrap lg:flex-nowrap items-center justify-between gap-4 mb-4">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                    Template Content
                    <span className="text-lg font-normal text-muted-foreground">
                        ({modules.length} {modules.length === 1 ? "Module" : "Modules"})
                    </span>
                </h2>
                <Button onClick={() => setSheetState({ open: true, type: 'add-module' })} variant="secondary">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    New Module
                </Button>
            </div>

            <TemplateModuleList 
                modules={modules}
                onEditModule={(m) => setSheetState({ open: true, type: 'edit-module', moduleId: m.id, initialTitle: m.title })}
                onDeleteModule={(m) => setItemToDelete({ type: 'module', id: m.id, title: m.title })}
                onAddLesson={(mid) => setSheetState({ open: true, type: 'add-lesson', moduleId: mid })}
                onDeleteLesson={(l) => setItemToDelete({ type: 'lesson', id: l.id, title: l.title })}
            />

            <TemplateActionSheet 
                open={sheetState.open}
                onOpenChange={(open) => !open && setSheetState({ open: false, type: null })}
                type={sheetState.type}
                initialTitle={sheetState.initialTitle}
                isSubmitting={isSubmitting}
                onSubmit={handleSheetSubmit}
            />

            <AlertDialog open={!!itemToDelete} onOpenChange={() => setItemToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <AlertTriangle className="text-destructive h-5 w-5" />
                            Are you sure?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the {itemToDelete?.type} "{itemToDelete?.title}".
                            This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                        <AlertDialogAction 
                            className="bg-destructive hover:bg-destructive/90" 
                            onClick={handleDelete}
                            disabled={isDeleting}
                        >
                            {isDeleting ? "Deleting..." : "Delete Forever"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

function LoadingSkeleton() {
    return (
        <div className="container-fluid mx-auto p-4 md:p-8">
            <Skeleton className="h-10 w-2/3 mb-2" />
            <Skeleton className="h-48 w-full mb-8 rounded-xl" />
            <div className="flex justify-between mb-4">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-10 w-32" />
            </div>
            <div className="space-y-4">
                <Skeleton className="h-16 w-full rounded-lg" />
                <Skeleton className="h-16 w-full rounded-lg" />
                <Skeleton className="h-16 w-full rounded-lg" />
            </div>
        </div>
    );
}
