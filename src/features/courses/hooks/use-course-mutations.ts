import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { 
  useUpdateCourseMultipart, 
} from "@/features/courses/api/use-courses";
import { 
  useCreateModule, 
  useUpdateModule, 
  useDeleteModule 
} from "@/features/courses/api/use-modules";
import { 
  useCreateLesson, 
  useCreateLessonFromTemplate, 
  useDeleteLesson, 
  useCloneLesson, 
  useSaveLessonAsTemplate, 
  useReorderLessons 
} from "@/features/courses/api/use-lessons";
import { generateImage, saveAiGeneratedImage } from "@/features/file-library/api/files.api";
import { getLowCreditStatus } from "@/features/billing/api/usage.api";
import { readFileAsDataURL } from "../utils/course-helpers";
import { Lesson } from "@/types/course";
import { CourseDto } from "@/features/courses/api/courses.api";
import { LessonCreationMode, SheetState } from "./use-course-detail-sheets";
import { PopulatedModule } from "./use-course-detail";
import { ModuleDto } from "../api/modules.api";
import { LessonDto } from "../api/lessons.api";

interface UseCourseMutationsProps {
  courseId: string | undefined;
  course: CourseDto | null | undefined;
  modules: PopulatedModule[];
  sheetState: SheetState;
  closeSheet: () => void;
  newItemTitle: string;
  newItemDescription: string;
  newItemProfileImageFile: File | null;
  lessonMode: LessonCreationMode;
  selectedTemplateId: string;
  uploadedFiles: File[];
  activeTab: string;
  selectedAiImage: string | null;
  aiImagePrompt: string;
  aiImageSize: "256x256" | "512x512" | "1024x1024";
  n: number;
  sessionId: string;
  setGeneratedImages: (urls: string[]) => void;
  setSessionId: (id: string) => void;
  setSelectedAiImage: (url: string | null) => void;
  setNewItemProfileImage: (url: string | undefined) => void;
  setTitleError: (error: string) => void;
  setDescriptionError: (error: string) => void;
}

export function useCourseMutations({
  courseId,
  course,
  modules,
  sheetState,
  closeSheet,
  newItemTitle,
  newItemDescription,
  newItemProfileImageFile,
  lessonMode,
  selectedTemplateId,
  uploadedFiles,
  activeTab,
  selectedAiImage,
  aiImagePrompt,
  aiImageSize,
  n,
  sessionId,
  setGeneratedImages,
  setSessionId,
  setSelectedAiImage,
  setNewItemProfileImage,
  setTitleError,
  setDescriptionError,
}: UseCourseMutationsProps) {
  const router = useRouter();
  const { toast } = useToast();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const [lessonToDelete, setLessonToDelete] = useState<Lesson | null>(null);
  const [moduleToDelete, setModuleToDelete] = useState<PopulatedModule | null>(null);
  
  const [lowCreditState, setLowCreditState] = useState<{
    isOpen: boolean;
    type: 'warn' | 'block';
    balance: number;
  }>({ isOpen: false, type: 'warn', balance: 0 });
  
  const [pendingAction, setPendingAction] = useState<'GENERATE_IMAGE' | 'SAVE_COURSE' | null>(null);

  // Mutations
  const updateCourseMultipartMutation = useUpdateCourseMultipart();
  const createModuleMutation = useCreateModule();
  const updateModuleMutation = useUpdateModule();
  const deleteModuleMutation = useDeleteModule();
  const createLessonMutation = useCreateLesson();
  const createLessonFromTemplateMutation = useCreateLessonFromTemplate();
  const deleteLessonMutation = useDeleteLesson();
  const cloneLessonMutation = useCloneLesson();
  const saveLessonAsTemplateMutation = useSaveLessonAsTemplate();
  const reorderLessonsMutation = useReorderLessons();

  const handleEditLesson = (lessonId: string) => {
    router.push(`/editor/${lessonId}`);
  };

  const handleReorderLessons = async (newLessons: Lesson[], moduleId: string) => {
    const lessonOrder: Record<string, number> = {};
    newLessons.forEach((lesson, index) => {
      lessonOrder[lesson.id] = index;
    });

    try {
      await reorderLessonsMutation.mutateAsync({
        lessonOrder,
        moduleId,
      });
      toast({
        title: "Order Updated",
        description: "Lessons reordered successfully.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Reorder Failed",
        description: "Could not save the new lesson order.",
      });
    }
  };

  const handleDeleteLesson = async () => {
    if (!lessonToDelete || !lessonToDelete.moduleId) return;
    setIsDeleting(true);
    try {
      await deleteLessonMutation.mutateAsync({ id: lessonToDelete.id });
      toast({
        title: "Lesson Deleted",
        description: `"${lessonToDelete.title}" has been permanently deleted.`,
      });
      setLessonToDelete(null);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Delete Failed",
        description: "There was an error deleting the lesson.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteModule = async () => {
    if (!moduleToDelete) return;
    setIsDeleting(true);
    try {
      await deleteModuleMutation.mutateAsync(moduleToDelete.id);
      toast({
        title: "Module Deleted",
        description: `"${moduleToDelete.title}" has been permanently deleted.`,
      });
      setModuleToDelete(null);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Delete Failed",
        description: error?.message || "There was an error deleting the module.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCloneLesson = async (lessonId: string) => {
    try {
      await cloneLessonMutation.mutateAsync({ id: lessonId });
      toast({
        title: "Lesson Cloned",
        description: "A copy of the lesson has been created in the same module.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Clone Failed",
        description: "There was an error cloning the lesson.",
      });
    }
  };

  const handleSaveLessonAsTemplate = async (lessonId: string, lessonTitle?: string) => {
    try {
      await saveLessonAsTemplateMutation.mutateAsync({
        lessonId,
        name: lessonTitle || "New Lesson Template",
        description: "",
      });
      toast({
        title: "Template Saved!",
        description: "The lesson has been saved as a new template.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: "There was an error saving the lesson as a template.",
      });
    }
  };

  const handleGenerateCourseImage = async (skipCheck = false) => {
    if (!aiImagePrompt.trim()) {
      toast({
        variant: "destructive",
        title: "Prompt Required",
        description: "Please enter a prompt to generate an image.",
      });
      return;
    }

    setIsGenerating(true);
    setGeneratedImages([]);
    setSelectedAiImage(null);

    if (!skipCheck) {
      try {
        const status = await getLowCreditStatus('IMAGE_CREATION');
        if (status && status.status === 'BLOCK') {
          setLowCreditState({ isOpen: true, type: 'block', balance: status.currentBalance });
          setIsGenerating(false);
          return;
        }
        if (status && status.status === 'WARN') {
          setLowCreditState({ isOpen: true, type: 'warn', balance: status.currentBalance });
          setPendingAction('GENERATE_IMAGE');
          setIsGenerating(false);
          return;
        }
      } catch (error) {
        console.error("Failed to check credit status", error);
      }
    }

    try {
      const { imageUrls, sessionId } = await generateImage({
        prompt: aiImagePrompt,
        n: n,
        size: aiImageSize,
      });
      setGeneratedImages(imageUrls);
      setSessionId(sessionId);
    } catch (error) {
      let errorMessage = 'Failed to generate images. Please try again.';
      if (error instanceof Error) {
        try {
          const errorData = JSON.parse(error.message);
          errorMessage = errorData.message || error.message;
        } catch {
          errorMessage = error.message;
        }
      }
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: errorMessage,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSheetSubmit = async (e?: React.FormEvent, skipCheck = false) => {
    if (e) e.preventDefault();
    if (!sheetState.type) return;
    if (isSubmitting || isGenerating) return;
    
    setIsSubmitting(true);
    setTitleError("");
    setDescriptionError("");

    let hasError = false;
    const MAX_TITLE_LENGTH = 120;
    const MAX_DESC_LENGTH = 1000;

    const isTitleRequired = sheetState.type !== "add-lesson" || lessonMode === "scratch";

    if (isTitleRequired && !newItemTitle.trim()) {
      setTitleError("Title is required.");
      hasError = true;
    } else if (newItemTitle.length > MAX_TITLE_LENGTH) {
      setTitleError(`Title cannot exceed ${MAX_TITLE_LENGTH} characters.`);
      hasError = true;
    }

    if (sheetState.type === "edit-course") {
      if (!newItemDescription.trim()) {
        setDescriptionError("Description is required.");
        hasError = true;
      } else if (newItemDescription.length > MAX_DESC_LENGTH) {
        setDescriptionError(`Description cannot exceed ${MAX_DESC_LENGTH} characters.`);
        hasError = true;
      }
    }

    if (hasError) {
      setIsSubmitting(false);
      return;
    }

    try {
      switch (sheetState.type) {
        case "add-module":
          if (courseId) {
            const nextIndex = modules.length > 0
              ? Math.max(...modules.map((m: PopulatedModule) => m.orderIndex || 0)) + 1
              : 0;

            await createModuleMutation.mutateAsync({
              title: newItemTitle,
              description: "",
              courseId: courseId,
              orderIndex: nextIndex,
              status: "DRAFT",
            } as ModuleDto);
            toast({
              title: "Module Added",
              description: `"${newItemTitle}" has been added.`,
            });
            closeSheet();
          }
          break;

        case "edit-module":
          if (sheetState.moduleId) {
            await updateModuleMutation.mutateAsync({
              id: sheetState.moduleId,
              payload: { title: newItemTitle } as Partial<ModuleDto>,
            });
            toast({
              title: "Module Updated",
              description: `The module has been renamed to "${newItemTitle}".`,
            });
            closeSheet();
          }
          break;

        case "add-lesson":
          if (sheetState.moduleId) {
            if (lessonMode === "scratch") {
              const targetModule = modules.find((m) => m.id === sheetState.moduleId);
              const nextIndex = (targetModule && targetModule.lessons.length > 0)
                ? Math.max(...targetModule.lessons.map((l: any) => l.orderIndex || 0)) + 1
                : 0;

              const created = await createLessonMutation.mutateAsync({
                title: newItemTitle,
                description: "",
                moduleId: sheetState.moduleId,
                orderIndex: nextIndex,
                status: "DRAFT",
              } as LessonDto);
              toast({
                title: "Lesson Added",
                description: `"${newItemTitle}" has been added from scratch.`,
              });
              if ((created as any)?.id) router.push(`/editor/${(created as any).id}?new=1`);
              closeSheet();
            } else if (lessonMode === "template") {
              await createLessonFromTemplateMutation.mutateAsync({
                moduleId: sheetState.moduleId,
                templateId: selectedTemplateId,
                title: newItemTitle || undefined,
              });
              toast({
                title: "Lesson Added",
                description: `A new lesson has been added from the template.`,
              });
              closeSheet();
            }
          }
          break;

        case "edit-course":
          if (course && courseId) {
            let finalProfileImageId = ""; // This should be handled properly based on the original logic
            
            // AI Image logic
            if (activeTab === "generate" && selectedAiImage) {
               if (!skipCheck) {
                try {
                  const status = await getLowCreditStatus('TEXT_GENERATION');
                  if (status && status.status === 'BLOCK') {
                    setLowCreditState({ isOpen: true, type: 'block', balance: status.currentBalance });
                    setIsSubmitting(false);
                    return;
                  }
                  if (status && status.status === 'WARN') {
                    setLowCreditState({ isOpen: true, type: 'warn', balance: status.currentBalance });
                    setPendingAction('SAVE_COURSE');
                    setIsSubmitting(false);
                    return;
                  }
                } catch (error) {
                  console.error("Failed to check credit status", error);
                }
              }

              try {
                const uploadedFile = await saveAiGeneratedImage(
                  selectedAiImage,
                  aiImagePrompt,
                  sessionId,
                  {
                    altText: aiImagePrompt,
                    description: `AI generated image: ${aiImagePrompt}`,
                    tag: "AI",
                  }
                );
                finalProfileImageId = (uploadedFile as any)?.fileId || (uploadedFile as any)?.id || "";
              } catch (uploadError) {
                toast({
                  variant: "destructive",
                  title: "Image Save Failed",
                  description: "Failed to save the AI generated image. Proceeding without it.",
                });
              }
            }

            await updateCourseMultipartMutation.mutateAsync({
              id: courseId,
              title: newItemTitle,
              description: newItemDescription,
              language: course.language,
              status: course.status,
              profileImageFile: finalProfileImageId || null,
            });
            toast({
              title: "Course Updated",
              description: "The course details have been saved.",
            });
            closeSheet();
          }
          break;
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    isSubmitting,
    isGenerating,
    isDeleting,
    lessonToDelete,
    setLessonToDelete,
    moduleToDelete,
    setModuleToDelete,
    lowCreditState,
    setLowCreditState,
    pendingAction,
    setPendingAction,
    handleEditLesson,
    handleReorderLessons,
    handleDeleteLesson,
    handleDeleteModule,
    handleCloneLesson,
    handleSaveLessonAsTemplate,
    handleGenerateCourseImage,
    handleSheetSubmit,
  };
}
