"use client";

import { 
  AlertTriangle 
} from "lucide-react";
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
import { Template } from "@/types/course";
import { useDeleteLessonTemplate } from "../api/use-lesson-templates";
import { useToast } from "@/hooks/use-toast";

interface TemplateDeleteDialogProps {
  template: Template | null;
  onClose: () => void;
}

export function TemplateDeleteDialog({ template, onClose }: TemplateDeleteDialogProps) {
  const { toast } = useToast();
  const deleteLessonTemplate = useDeleteLessonTemplate();

  const handleDelete = async () => {
    if (!template) return;

    if (['template-standard', 'template-video', 'template-quiz'].includes(template.id)) {
      toast({ variant: 'destructive', title: 'Deletion Failed', description: 'Built-in templates cannot be deleted.' });
      onClose();
      return;
    }

    if (!template.id || template.id === 'undefined' || template.id === 'null') {
      toast({
        variant: 'destructive',
        title: 'Deletion Failed',
        description: 'Template ID is invalid. Please refresh the page and try again.'
      });
      return;
    }

    try {
      await deleteLessonTemplate.mutateAsync(template.id);
      toast({
        title: 'Template Deleted',
        description: `"${template.name}" has been permanently deleted.`,
      });
      onClose();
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

  return (
    <AlertDialog open={!!template} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="text-destructive" /> Are you absolutely sure?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the template
            <strong className="px-1">"{template?.name}"</strong>.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive hover:bg-destructive/90"
            onClick={handleDelete}
            disabled={deleteLessonTemplate.isPending}
          >
            {deleteLessonTemplate.isPending ? 'Deleting ...' : 'Delete Forever'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
