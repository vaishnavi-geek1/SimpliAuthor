"use client";

import { useState, useEffect } from "react";
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetDescription 
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Template } from "@/types/course";
import { useUpdateLessonTemplate } from "../api/use-lesson-templates";
import { useToast } from "@/hooks/use-toast";

interface TemplateEditSheetProps {
  template: Template | null;
  isOpen: boolean;
  onClose: () => void;
}

export function TemplateEditSheet({ template, isOpen, onClose }: TemplateEditSheetProps) {
  const [editedTemplate, setEditedTemplate] = useState<Template | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const { toast } = useToast();
  const updateLessonTemplate = useUpdateLessonTemplate();

  useEffect(() => {
    setEditedTemplate(template);
    setNameError(null);
  }, [template]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editedTemplate) return;

    setNameError(null);
    if (!editedTemplate.name.trim()) {
      setNameError("Name is required");
      return;
    }

    if (!editedTemplate.id || editedTemplate.id === 'undefined' || editedTemplate.id === 'null') {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Template ID is invalid. Please refresh the page and try again.'
      });
      return;
    }

    try {
      await updateLessonTemplate.mutateAsync({
        lessonId: editedTemplate.id,
        title: editedTemplate.name,
      });
      toast({ title: 'Template Updated', description: 'Your changes have been saved.' });
      onClose();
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

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Edit Template</SheetTitle>
          <SheetDescription>Update the name and description for this template.</SheetDescription>
        </SheetHeader>
        <form onSubmit={handleUpdate} className="grid gap-6 py-6">
          <div className="grid items-center gap-2">
            <Label htmlFor="template-name">Name</Label>
            <Input
              id="template-name"
              value={editedTemplate?.name || ''}
              onChange={(e) => {
                setEditedTemplate(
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
              value={editedTemplate?.description || ''}
              onChange={(e) =>
                setEditedTemplate(
                  (prev) => prev && { ...prev, description: e.target.value }
                )
              }
              rows={3}
            />
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={updateLessonTemplate.isPending}>
              {updateLessonTemplate.isPending ? 'Saving ...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
