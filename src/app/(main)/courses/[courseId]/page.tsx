"use client";

import { useState, useRef, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  useCourseById,
  useUpdateCourse,
  useUpdateCourseMultipart,
  useUpdateCourseWithQuery,
} from "@/features/courses/api/use-courses";
import { generateImage, saveAiGeneratedImage } from "@/features/file-library/api/files.api";
import { getLowCreditStatus } from "@/features/billing/api/usage.api";
import { LowCreditModal } from "@/components/common/LowCreditModal";
import {
  Course,
  Module,
  Lesson,
  Template,
  GeneratedLesson,
  User,
} from "@/types/course";
import { Skeleton } from "@/components/ui/skeleton";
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
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  FileText,
  Pencil,
  Trash2,
  AlertTriangle,
  PlusCircle,
  UploadCloud,
  ArrowLeft,
  Eye,
  ImageIcon,
  Sparkles,
  Copy,
  Save,
  MoreHorizontal,
  Globe,
  Library,
  CheckCircle2,
  Wand2,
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
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useCookie } from "@/hooks/use-cookie";
import {
  useModulesByCourse,
  useCreateModule,
  useUpdateModule,
  useDeleteModule,
} from "@/features/courses/api/use-modules";
import {
  useLessonsByModules,
  useCreateLessonFromTemplate,
  useCreateLesson,
  useDeleteLesson,
  useCloneLesson,
  useSaveLessonAsTemplate,
  useLessonTemplates,
  useReorderLessons,
} from "@/features/courses/api/use-lessons";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import ImageLibrary from "@/features/file-library/components/ImageLibrary";
import { getLastTrigger, setLastTrigger } from "@/lib/focus-tracker";
// 1. Define the constant here to resolve the "cannot find name" error.
const MAX_TITLE_LENGTH = 120;
const MAX_DESC_LENGTH = 1000;

type PopulatedModule = Module & { lessons: Lesson[] };

type SheetType = "add-module" | "edit-module" | "add-lesson" | "edit-course";

type LessonCreationMode = "scratch" | "generate" | "template";

type SheetState = {
  open: boolean;
  type: SheetType | null;
  moduleId?: string;
  courseId?: string;
  title?: string;
  description?: string;
  profileImage?: string;
  language?: string;
};

// --- UTILITY FUNCTION FOR LANGUAGE CODE CONVERSION ---
const getLanguageDisplayName = (
  code: string | undefined | null
): string | undefined => {
  if (!code) return undefined;

  switch (code.toLowerCase()) {
    case "en":
      return "English";
    case "es":
      return "Spanish";
    case "fr":
      return "French";
    default:
      // Return the code itself if no known mapping exists
      return code;
  }
};

// --- NEW/UPDATED: Image File Validation Check ---
const isImageFile = (file: File): boolean => {
  const extension = file.name.split(".").pop()?.toLowerCase();
  // Only allow png, jpg, jpeg
  if (["png", "jpg", "jpeg"].includes(extension || "")) return true;
  // Also allow by mime when available
  return ["image/png", "image/jpeg"].includes(file.type);
};
// -----------------------------------------------

// --- Sortable Item Component ---
function SortableLessonItem({
  lesson,
  handleEditLesson,
  handleCloneLesson,
  handleSaveLessonAsTemplate,
  confirmDeleteLesson,
  module
}: {
  lesson: any;
  handleEditLesson: (id: string) => void;
  handleCloneLesson: (id: string) => void;
  handleSaveLessonAsTemplate: (id: string, title: string) => void;
  confirmDeleteLesson: (lesson: Lesson, e?: React.MouseEvent | React.KeyboardEvent) => void;
  module: any;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: lesson.id });
  const triggerRef = useRef<HTMLButtonElement>(null);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between rounded-md p-3 hover:bg-muted/50 ${isDragging ? "bg-muted shadow-lg" : ""}`}
    >
      <div className="flex items-center gap-3">
        <div {...attributes} {...listeners} className="cursor-grab hover:text-foreground touch-none" role="button" aria-label="Reorder lesson" tabIndex={0}>
          <GripVertical className="h-5 w-5 text-muted-foreground/50 hover:text-foreground transition-colors" />
        </div>
        <FileText className="h-5 w-5 text-muted-foreground" />
        <Link href={`/editor/${lesson.id}`}>
          <span className="font-medium cursor-pointer">
            {lesson.title}
          </span>
        </Link>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            setLastTrigger(e.currentTarget as HTMLElement);
            handleEditLesson(lesson.id);
          }}
          aria-label="Edit lesson"
        >
          <Pencil className="h-4 w-4" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button ref={triggerRef} variant="ghost" size="icon" aria-label="Lesson actions">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              className="text-black focus:text-black focus:bg-black/10"
              onClick={() => {
                if (triggerRef.current) setLastTrigger(triggerRef.current);
                handleCloneLesson(lesson.id);
              }}
            >
              <Copy className="mr-2 h-4 w-4" /> Clone
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-black focus:text-black focus:bg-black/10"
              onClick={() => {
                if (triggerRef.current) setLastTrigger(triggerRef.current);
                handleSaveLessonAsTemplate(
                  lesson.id,
                  lesson.title
                );
              }}
            >
              <Save className="mr-2 h-4 w-4" /> Save as Template
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive focus:bg-destructive/10"
              onClick={() => {
                if (triggerRef.current) setLastTrigger(triggerRef.current);
                confirmDeleteLesson({
                  ...lesson,
                  moduleId: module.id,
                  blocks: [],
                } as Lesson)
              }}
            >
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>

          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </li>
  );
}

// --- Sortable List Component ---
function LessonSortableList({
  lessons,
  module,
  onReorder,
  handleEditLesson,
  handleCloneLesson,
  handleSaveLessonAsTemplate,
  confirmDeleteLesson,
}: {
  lessons: any[];
  module: any;
  onReorder: (newOrder: any[]) => void;
  handleEditLesson: (id: string) => void;
  handleCloneLesson: (id: string) => void;
  handleSaveLessonAsTemplate: (id: string, title: string) => void;
  confirmDeleteLesson: (lesson: Lesson, e?: React.MouseEvent | React.KeyboardEvent) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = lessons.findIndex((item) => item.id === active.id);
      const newIndex = lessons.findIndex((item) => item.id === over?.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const newItems = arrayMove(lessons, oldIndex, newIndex);
        onReorder(newItems);
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={lessons.map((l) => l.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className="space-y-2">
          {lessons.map((lesson) => (
            <SortableLessonItem
              key={lesson.id}
              lesson={lesson}
              module={module}
              handleEditLesson={handleEditLesson}
              handleCloneLesson={handleCloneLesson}
              handleSaveLessonAsTemplate={handleSaveLessonAsTemplate}
              confirmDeleteLesson={confirmDeleteLesson}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}


export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const courseIdParam = params.courseId;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const courseImageInputRef = useRef<HTMLInputElement>(null);
  const [user] = useCookie<User | null>("userData", null);

  // Course comes from API; modules are derived via useMemo
  const { data: lessonTemplates = [] } = useLessonTemplates();
  const [lessonToDelete, setLessonToDelete] = useState<any>(null);
  const [moduleToDelete, setModuleToDelete] = useState<any>(null);
  const [sheetState, setSheetState] = useState<SheetState>({
    open: false,
    type: null,
  });
  const [newItemTitle, setNewItemTitle] = useState("");
  const [newItemDescription, setNewItemDescription] = useState("");
  const [newItemProfileImage, setNewItemProfileImage] = useState<
    string | undefined
  >(undefined);
  const [newItemProfileImageFile, setNewItemProfileImageFile] =
    useState<File | null>(null);

  const [lessonMode, setLessonMode] = useState<LessonCreationMode>("scratch");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("none");
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiImagePrompt, setAiImagePrompt] = useState("");
  const [aiImageSize, setAiImageSize] = useState<"256x256" | "512x512" | "1024x1024">("512x512");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [sessionId, setSessionId] = useState<string>("");
  const [n, setN] = useState<number>(1);
  const [selectedAiImage, setSelectedAiImage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("upload");
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: apiCourse, isLoading: apiLoading } = useCourseById(
    typeof courseIdParam === "string" ? courseIdParam : undefined
  );

  const updateCourseMutation = useUpdateCourse();
  const updateCourseMultipartMutation = useUpdateCourseMultipart();
  const updateCourseWithQueryMutation = useUpdateCourseWithQuery();
  const { data: apiModules } = useModulesByCourse(
    typeof courseIdParam === "string" ? courseIdParam : undefined
  );
  const createModuleMutation = useCreateModule();
  const updateModuleMutation = useUpdateModule();
  const moduleIds = (apiModules || []).map((m: any) => m.id as string);
  const lessonsQueries = useLessonsByModules(moduleIds);
  const createLessonFromTemplateMutation = useCreateLessonFromTemplate();
  const createLessonMutation = useCreateLesson();
  const deleteLessonMutation = useDeleteLesson();
  const deleteModuleMutation = useDeleteModule();
  const cloneLessonMutation = useCloneLesson();
  const saveLessonAsTemplateMutation = useSaveLessonAsTemplate();
  const reorderLessonsMutation = useReorderLessons();
  const [openImageLibrayModal, setOpenImageLibrayModal] = useState(false);
  const [NewCourseProfileImageId, setNewCourseProfileImageId] =
    useState<string>("");

  const [lowCreditState, setLowCreditState] = useState<{
    isOpen: boolean;
    type: 'warn' | 'block';
    balance: number;
  }>({ isOpen: false, type: 'warn', balance: 0 });

  const [pendingAction, setPendingAction] = useState<'GENERATE_IMAGE' | 'SAVE_COURSE' | null>(null);
  const [titleError, setTitleError] = useState("");
  const [descriptionError, setDescriptionError] = useState("");
  const lastSheetTriggerRef = useRef<HTMLElement | null>(null);

  const modules = useMemo<PopulatedModule[]>(() => {
    if (!apiModules || apiModules.length === 0) return [];
    return (apiModules as any[]).map((m, idx) => {
      const lessonsResult = lessonsQueries[idx];
      const lessons = (lessonsResult?.data || []).map((l: any) => ({
        id: l.id,
        moduleId: m.id,
        title: l.title,
        orderIndex: l.orderIndex,
        blocks: l.blocks || [],
      })) as Lesson[];
      return {
        id: m.id,
        courseId: m.courseId,
        title: m.title,
        orderIndex: m.orderIndex,
        lessons,
      } as PopulatedModule;
    });
  }, [apiModules, lessonsQueries]);

  const loading = Boolean(
    apiLoading || (lessonsQueries || []).some((q: any) => q?.isLoading)
  );

  const handleEditLesson = (lessonId: string) => {
    router.push(`/editor/${lessonId}`);
  };

  const confirmDeleteLesson = (lesson: any, e?: React.MouseEvent | React.KeyboardEvent) => {
    if (e) setLastTrigger(e.currentTarget as HTMLElement);
    setLessonToDelete(lesson);
  };
  const confirmDeleteModule = (module: any, e?: React.MouseEvent | React.KeyboardEvent) => {
    if (e) setLastTrigger(e.currentTarget as HTMLElement);
    setModuleToDelete(module);
  };

  const handleReorderLessons = async (newLessons: any[], moduleId: string) => {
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
      await deleteModuleMutation.mutateAsync(moduleToDelete.moduleId);
      toast({
        title: "Module Deleted",
        description: `"${moduleToDelete.title}" has been permanently deleted.`,
      });
      setModuleToDelete(null);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Delete Failed",
        description:
          error?.message || "There was an error deleting the module.",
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
        description:
          "A copy of the lesson has been created in the same module.",
      });
    } catch (error) {
      console.error("Failed to clone lesson:", error);
      toast({
        variant: "destructive",
        title: "Clone Failed",
        description: "There was an error cloning the lesson.",
      });
    }
  };

  const handleSaveLessonAsTemplate = async (
    lessonId: string,
    lessonTitle?: string
  ) => {
    try {
      await saveLessonAsTemplateMutation.mutateAsync({
        lessonId,
        name: lessonTitle || "New Lesson Template",
        description: "",
      });
      toast({
        title: "Template Saved!",
        description: "The course has been saved as a new template.",
      });
    } catch (error) {
      console.error("Failed to save lesson as template:", error);
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: "There was an error saving the lesson as a template.",
      });
    }
  };

  const readFileAsDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const openSheet = (
    type: SheetType,
    context?: {
      moduleId?: string;
      title?: string;
      description?: string;
      profileImage?: string;
      language?: string;
      event?: React.MouseEvent | React.KeyboardEvent;
    }
  ) => {
    if (context?.event) {
      const trigger = context.event.currentTarget as HTMLElement;
      lastSheetTriggerRef.current = trigger;
      setLastTrigger(trigger);
    }
    setNewItemTitle(context?.title || "");
    setNewItemDescription(context?.description || "");
    setNewItemProfileImage(context?.profileImage || undefined);
    setSheetState({
      open: true,
      type: type,
      moduleId: context?.moduleId,
      ...context,
    });
  };

  const closeSheet = () => {
    setSheetState({ open: false, type: null });
    setNewItemTitle("");
    setNewItemDescription("");
    setNewItemProfileImage(undefined);
    setNewItemProfileImageFile(null);
    setUploadedFiles([]);
    setLessonMode("scratch");
    setAiImagePrompt("");
    setGeneratedImages([]);
    setSelectedAiImage(null);
    setActiveTab("upload");
    setSelectedTemplateId("none");
    setTitleError("");
    setDescriptionError("");
  };

  const handleSheetSubmit = async (e?: React.FormEvent | undefined, arg?: boolean | unknown) => {
    const skipCheck = typeof arg === 'boolean' ? arg : false;
    if (e && e.preventDefault) e.preventDefault();
    if (!sheetState.type) return;
    if (isSubmitting || isGenerating) return;
    setIsSubmitting(true);

    // 3. Add Validation Logic
    setTitleError("");
    setDescriptionError("");

    let hasError = false;

    // Title validation: Required for everything except add-lesson with template mode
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
          if (typeof courseIdParam === "string") {
            const nextIndex = (apiModules && apiModules.length > 0)
              ? Math.max(...apiModules.map((m: any) => m.orderIndex || 0)) + 1
              : 0;

            await createModuleMutation.mutateAsync({
              title: newItemTitle,
              description: "",
              courseId: courseIdParam,
              orderIndex: nextIndex,
              status: "DRAFT",
            } as any);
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
              payload: { title: newItemTitle } as any,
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
              const targetModule = modules.find(
                (m) => m.id === sheetState.moduleId
              );
              const nextIndex = (targetModule && targetModule.lessons.length > 0)
                ? Math.max(...targetModule.lessons.map((l: any) => l.orderIndex || 0)) + 1
                : 0;

              const created = await createLessonMutation.mutateAsync({
                title: newItemTitle,
                description: "",
                moduleId: sheetState.moduleId,
                orderIndex: nextIndex,
                status: "DRAFT",
              } as any);
              toast({
                title: "Lesson Added",
                description: `"${newItemTitle}" has been added from scratch.`,
              });
              // Navigate directly to editor with new=1 flag so it initializes with Title only
              try {
                if ((created as any)?.id)
                  router.push(`/editor/${(created as any).id}?new=1`);
              } catch { }
              closeSheet();
            } else if (lessonMode === "template") {
              if (!selectedTemplateId || selectedTemplateId === "none") {
                toast({
                  variant: "destructive",
                  title: "No Template Selected",
                  description:
                    "Please choose a template to create the lesson from.",
                });
                return;
              }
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
            } else if (lessonMode === "generate") {
              if (uploadedFiles.length === 0) {
                toast({
                  variant: "destructive",
                  title: "No files selected",
                  description:
                    "Please upload at least one document to generate the lesson.",
                });
                return;
              }
              setIsGenerating(true);
              try {
                const fileDataUris = await Promise.all(
                  uploadedFiles.map(readFileAsDataURL)
                );
                toast({
                  title: "Generating Lesson ...",
                  description:
                    "The AI is creating your lesson. This may take a moment.",
                });
                const generatedLesson: any = {};
                await createLessonMutation.mutateAsync({
                  moduleId: sheetState.moduleId,
                  title: generatedLesson.title,
                  blocks: generatedLesson.blocks.map((b: any) => ({ ...b })),
                } as any);
                toast({
                  title: "Lesson Generated!",
                  description: `"${generatedLesson.title}" has been created by AI.`,
                });
                closeSheet();
              } catch (error) {
                console.error("Lesson generation failed:", error);
                toast({
                  variant: "destructive",
                  title: "Generation Failed",
                  description:
                    "The AI failed to generate the lesson. Please try again.",
                });
              } finally {
                setIsGenerating(false);
              }
            }
          }
          break;
        case "edit-course":
          if (
            apiCourse &&
            typeof courseIdParam === "string"
          ) {

            let finalProfileImageId = NewCourseProfileImageId;

            // If on Generate tab and has selected AI image, upload it first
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
                if (uploadedFile?.fileId) {
                  finalProfileImageId = uploadedFile.fileId;
                } else if ((uploadedFile as any)?.id) {
                  finalProfileImageId = (uploadedFile as any).id;
                }
              } catch (uploadError) {
                console.error("Failed to save AI image:", uploadError);
                toast({
                  variant: "destructive",
                  title: "Image Save Failed",
                  description:
                    "Failed to save the AI generated image. Proceeding without it.",
                });
                return;
              }
            }



            const hasImageFile = Boolean(finalProfileImageId);

            await updateCourseMultipartMutation.mutateAsync({
              id: courseIdParam,
              title: newItemTitle,
              description: newItemDescription,
              language: (apiCourse as any)?.language,
              status: (apiCourse as any)?.status,
              profileImageFile: hasImageFile ? finalProfileImageId : null,
              // profileImageFile: hasImageFile ? newItemProfileImageFile : null,
            });
            toast({
              title: "Course Updated",
              description: "The course details have been saved.",
            });
            closeSheet();
          }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- Course Image Upload Handler with Validation ---
  const handleCourseImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    setNewItemProfileImageFile(null);
    setNewItemProfileImage(undefined);

    if (file) {
      // 1. Validation Check
      if (!isImageFile(file)) {
        toast({
          variant: "destructive",
          title: "Invalid File Type",
          description:
            "Please upload a supported image file (PNG, JPG, JPEG, SVG).",
        });
        // Reset file input value
        e.target.value = "";
        return;
      }

      // 2. Process valid file
      setNewItemProfileImageFile(file);
      readFileAsDataURL(file).then((dataUrl) => {
        setNewItemProfileImage(dataUrl);
      });
    }
  };
  // ---------------------------------------------------

  const handleGenerateCourseImage = async (arg?: boolean | unknown) => {
    const skipCheck = typeof arg === 'boolean' ? arg : false;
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

          if (Array.isArray(errorData.errors) && errorData.errors.length > 0) {
            const details = errorData.errors.map((e: any) => e.error).join(', ');
            errorMessage = `${errorMessage}: ${details}`;
          }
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



  const getSheetInfo = () => {
    switch (sheetState.type) {
      case "add-module":
        return {
          title: "Add New Module",
          description: "Create a new module to organize your lessons.",
        };
      case "edit-module":
        return {
          title: "Edit Module",
          description: "Rename your existing module.",
        };
      case "add-lesson":
        return {
          title: "Add New Lesson",
          description: "Create a new lesson within this module.",
        };
      case "edit-course":
        return {
          title: "Edit Course",
          description:
            "Update the title, description, and profile image for your course.",
        };
      default:
        return { title: "", description: "" };
    }
  };

  const sheetInfo = getSheetInfo();

  if (loading) {
    return (
      <div className="container-fluid mx-auto p-4 md:p-8">
        <Skeleton className="h-10 w-2/3 mb-2" />
        <Skeleton className="h-5 w-full mb-8" />
        <div className="space-y-4">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      </div>
    );
  }

  if (!apiCourse) {
    return (
      <div className="container-fluid mx-auto p-4 md:p-8 text-center">
        <h1 className="text-2xl font-bold">Course Not Found</h1>
        <p className="text-muted-foreground">
          The course you are looking for does not exist.
        </p>
      </div>
    );
  }

  // Get the display name for the course language
  const languageDisplayName = getLanguageDisplayName(
    (apiCourse as any)?.language
  );
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "";

  return (
    <div className="container-fluid mx-auto p-4 md:p-8">
      <div className="mb-6">
        <Button asChild variant="outline" size="sm">
          <Link href="/courses">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Courses
          </Link>
        </Button>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap lg:flex-nowrap xl:flex-nowrap flex-row items-start justify-between gap-4">
              <div className="flex flex-wrap lg:flex-nowrap xl:flex-nowrap items-start gap-4">
                {(apiCourse as any)?.profileImage ? (
                  <div className="relative h-24 w-24 flex-shrink-0">
                    <Image
                      src={`${API_BASE_URL}${(apiCourse as any)?.profileImage}`}
                      alt={(apiCourse as any)?.title}
                      fill
                      className="rounded-md object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      priority
                      unoptimized
                    />
                  </div>
                ) : (
                  <div className="relative h-24 w-24 flex-shrink-0">
                    <Image
                      src="/polar-lights-5858656_1280.jpg"
                      alt={(apiCourse as any)?.title}
                      fill
                      className="rounded-md object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      unoptimized
                      priority
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <h1 className="text-3xl leading-none font-semibold tracking-tight">
                    {(apiCourse as any)?.title}
                  </h1>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {languageDisplayName && (
                      <div className="flex items-center gap-1">
                        <Globe className="h-4 w-4" />
                        {languageDisplayName}
                      </div>
                    )}
                    {(apiCourse as any)?.generatedByAI && (
                      <>
                        <span>|</span>
                        <span className="inline-flex items-center rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-2 py-0.5 text-[10px] text-white font-medium">
                          <Wand2 className="mr-1 h-3 w-3" />
                          AI Generated
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button variant="secondary" asChild>
                  <Link
                    href={`/preview/course/${(apiCourse as any)?.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    Preview Course
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={(e) =>
                    openSheet("edit-course", {
                      title: (apiCourse as any)?.title,
                      description: (apiCourse as any)?.description || "",
                      profileImage: (apiCourse as any)?.profileImage,
                      language: (apiCourse as any)?.language,
                      event: e,
                    })
                  }
                  aria-label="Edit course"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
            </div>
            {(apiCourse as any)?.description && (
              <CardDescription className="text-black leading-relaxed">
                {(apiCourse as any)?.description}
              </CardDescription>
            )}
          </div>
        </CardHeader>
      </Card>

      <div className="flex flex-wrap md:flex-nowrap lg:flex-nowrap items-center justify-between gap-4 mb-4">
        {/* MODIFIED: Added dynamic module count here */}
        <h2 className="text-2xl font-bold flex items-center gap-2">
          Course Content
          <span className="text-lg font-normal text-muted-foreground">
            ({modules.length} {modules.length === 1 ? "Module" : "Modules"})
          </span>
        </h2>
        <Button onClick={(e) => openSheet("add-module", { event: e })} variant={"secondary"}>
          <PlusCircle className="mr-2 h-4 w-4" />
          New Module
        </Button>
      </div>

      <Accordion
        type="multiple"
        defaultValue={modules.map((m) => m.id)}
        className="w-full space-y-4"
      >
        {modules.map((module) => (
          <AccordionItem
            value={module.id}
            key={module.id}
            className="border rounded-lg bg-card"
          >
            <div className="flex items-center w-full p-6">
              <AccordionTrigger
                className="p-0 text-lg font-semibold hover:no-underline flex-1 text-left"
                aria-label={`Toggle module ${module.title}`}
              >
                <span>{module.title}</span>
              </AccordionTrigger>
              <div className="flex items-center gap-2 ml-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    openSheet("edit-module", {
                      moduleId: module.id,
                      title: module.title,
                      event: e,
                    });
                  }}
                  aria-label="Edit module"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive focus:text-destructive focus:bg-destructive/10 hover:bg-destructive/10 hover:text-destructive"
                onClick={(e) =>
                  confirmDeleteModule({ ...module, moduleId: module.id }, e)
                }
                aria-label="Delete module"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <AccordionContent className="p-6 pt-0">
              {module.lessons.length > 0 ? (
                <LessonSortableList
                  lessons={module.lessons}
                  module={module}
                  onReorder={(newItems) => handleReorderLessons(newItems, module.id)}
                  handleEditLesson={handleEditLesson}
                  handleCloneLesson={handleCloneLesson}
                  handleSaveLessonAsTemplate={handleSaveLessonAsTemplate}
                  confirmDeleteLesson={confirmDeleteLesson}
                />
              ) : (
                <p className="text-muted-foreground text-center p-4">
                  No lessons in this module yet.
                </p>
              )}
              <Button
                variant="secondary"
                size="sm"
                className="mt-4"
                onClick={(e) => openSheet("add-lesson", { moduleId: module.id, event: e })}
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Lesson
              </Button>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <AlertDialog
        open={!!lessonToDelete}
        onOpenChange={() => setLessonToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="text-destructive" /> Are you sure?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the lesson "{lessonToDelete?.title}".
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDeleteLesson}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting ..." : "Delete Forever"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!moduleToDelete}
        onOpenChange={() => setModuleToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="text-destructive" /> Are you sure?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the module "{moduleToDelete?.title}".
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDeleteModule}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting ..." : "Delete Forever"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Sheet
        open={sheetState.open}
        onOpenChange={(open) => !open && closeSheet()}
      >
        <SheetContent
          className="sm:max-w-lg overflow-y-auto"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            const focusTarget = lastSheetTriggerRef.current || getLastTrigger();
            if (focusTarget && document.body.contains(focusTarget)) {
              requestAnimationFrame(() => {
                focusTarget.focus();
              });
            }
          }}
        >
          <SheetHeader>
            <SheetTitle>{sheetInfo.title}</SheetTitle>
            <SheetDescription>{sheetInfo.description}</SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSheetSubmit} className="grid gap-4 py-4">
            {sheetState.type !== "add-lesson" && (
              <div className="space-y-4">
                <Label htmlFor="item-title">
                  <span className="required">Title</span>
                  {/* Edit Course / Add Module / Edit Module Title Counter */}
                  <span
                    className={`float-right text-sm ${newItemTitle.length > MAX_TITLE_LENGTH
                      ? "text-destructive"
                      : "text-muted-foreground"
                      }`}
                  >
                    {newItemTitle.length} / {MAX_TITLE_LENGTH}
                  </span>
                </Label>
                <Input
                  id="item-title"
                  value={newItemTitle}
                  onChange={(e) => {
                    setNewItemTitle(e.target.value);
                    if (titleError) setTitleError("");
                  }}
                  placeholder={
                    sheetState.type === "edit-course"
                      ? "Your course title"
                      : "Your module title"
                  }
                  maxLength={MAX_TITLE_LENGTH}
                  aria-invalid={!!titleError || newItemTitle.length > MAX_TITLE_LENGTH}
                  aria-describedby={
                    titleError
                      ? "item-title-error"
                      : newItemTitle.length > MAX_TITLE_LENGTH
                        ? "item-title-length-error"
                        : undefined
                  }
                />
                {titleError && (
                  <p id="item-title-error" className="mt-1 text-sm text-red-600" role="alert">
                    {titleError}
                  </p>
                )}
                {newItemTitle.length > MAX_TITLE_LENGTH && !titleError && (
                  <p id="item-title-length-error" className="mt-1 text-sm text-red-600" role="alert">
                    Title cannot exceed {MAX_TITLE_LENGTH} characters.
                  </p>
                )}
              </div>
            )}
            {sheetState.type === "edit-course" && (
              <div className="space-y-4">
                <Label htmlFor="item-description">
                  <span className="required">Description</span>
                  <span
                    className={`float-right text-sm ${newItemDescription.length > MAX_DESC_LENGTH
                      ? "text-destructive"
                      : "text-muted-foreground"
                      }`}
                  >
                    {newItemDescription.length} / {MAX_DESC_LENGTH}
                  </span>
                </Label>
                <Textarea
                  id="item-description"
                  value={newItemDescription}
                  onChange={(e) => {
                    setNewItemDescription(e.target.value);
                    if (descriptionError) setDescriptionError("");
                  }}
                  placeholder="A brief summary of your course."
                  rows={10}
                  maxLength={MAX_DESC_LENGTH}
                  aria-invalid={!!descriptionError || newItemDescription.length > MAX_DESC_LENGTH}
                  aria-describedby={
                    descriptionError
                      ? "item-description-error"
                      : newItemDescription.length > MAX_DESC_LENGTH
                        ? "item-description-length-error"
                        : undefined
                  }
                />
                {descriptionError && (
                  <p id="item-description-error" className="mt-1 text-sm text-red-600" role="alert">
                    {descriptionError}
                  </p>
                )}
                {newItemDescription.length > MAX_DESC_LENGTH && !descriptionError && (
                  <p id="item-description-length-error" className="mt-1 text-sm text-red-600" role="alert">
                    Description cannot exceed {MAX_DESC_LENGTH} characters.
                  </p>
                )}
              </div>
            )}
            {sheetState.type === "edit-course" && (
              <div className="space-y-4">
                <Label htmlFor="course-image">Course Image</Label>
                <Input
                  id="course-image"
                  className="hidden"
                />
                <div className="flex gap-4">
                  <div className="w-24 h-24 rounded-md bg-muted flex items-center justify-center overflow-hidden">
                    {newItemProfileImage ? (
                      <Image
                        src={
                          newItemProfileImage.startsWith("/api/")
                            ? API_BASE_URL + newItemProfileImage
                            : newItemProfileImage
                        }
                        alt="Course profile image"
                        width={96}
                        height={96}
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <Image
                          src="/polar-lights-5858656_1280.jpg"
                          alt="Placeholder image"
                          width={96}
                          height={96}
                          className="object-cover w-full h-full"
                          sizes="96px"
                          unoptimized
                        />
                      </div>
                    )}
                  </div>
                  <Tabs
                    value={activeTab}
                    onValueChange={setActiveTab}
                    className="w-[calc(100%-7rem)]"
                  >
                    <TabsList className="grid w-full grid-cols-2">
                      <TooltipProvider>
                        <TabsTrigger value="upload">Library</TabsTrigger>
                        <TabsTrigger value="generate">
                          Generate Image
                        </TabsTrigger>
                      </TooltipProvider>
                    </TabsList>
                    <TabsContent value="upload" className="pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={() => setOpenImageLibrayModal?.(true)}
                      >
                        <Library className="mr-2 h-4 w-4" />
                        Choose from Library
                      </Button>
                    </TabsContent>
                    <TabsContent value="generate" className="pt-2 space-y-2">
                      <div className="flex gap-2">
                        <Input
                          value={aiImagePrompt}
                          onChange={(e) => setAiImagePrompt(e.target.value)}
                          placeholder="e.g. a simple logo for a marketing course"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="ai-image-count">Number of Images</Label>
                        <Select
                          value={n.toString()}
                          onValueChange={(val) => setN(parseInt(val))}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select count" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1 Image</SelectItem>
                            <SelectItem value="2">2 Images</SelectItem>
                            <SelectItem value="3">3 Images</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="imageSize">Dimension</Label>
                        <Input
                          id="imageSize"
                          name="imageSize"
                          className='hidden'
                        />
                        <Select
                          value={aiImageSize}
                          onValueChange={(val: "256x256" | "512x512" | "1024x1024") => setAiImageSize(val)}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select size" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="256x256">256 x 256 px</SelectItem>
                            <SelectItem value="512x512">512 x 512 px</SelectItem>
                            <SelectItem value="1024x1024">1024 x 1024 px</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        type="button"
                        onClick={handleGenerateCourseImage}
                        disabled={isGenerating || !aiImagePrompt.trim()}
                        className="w-full"
                      >
                        <Sparkles className="mr-2 h-4 w-4" />
                        {isGenerating
                          ? "Generating ..."
                          : generatedImages?.length > 0
                            ? "Regenerate with AI"
                            : "Generate with AI"}
                      </Button>

                      {/* Generated Images Grid */}
                      {activeTab === "generate" &&
                        generatedImages.length > 0 && (
                          <div className="grid grid-cols-2 gap-2 mt-2">
                            {generatedImages.map((url, idx) => (
                              <div
                                key={idx}
                                className={`relative aspect-square cursor-pointer rounded-md overflow-hidden border-2 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none focus-visible:ring-offset-2 ${selectedAiImage === url
                                  ? "border-primary ring-2 ring-primary ring-offset-2"
                                  : "border-transparent hover:border-muted-foreground/50"
                                  }`}
                                onClick={() => {
                                  setSelectedAiImage(url);
                                  setNewItemProfileImage(url);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    setSelectedAiImage(url);
                                    setNewItemProfileImage(url);
                                  }
                                }}
                                tabIndex={0}
                                role="button"
                                aria-label={`Select AI generated image ${idx + 1}`}
                              >
                                <Image
                                  src={url}
                                  alt={`Generated ${idx}`}
                                  fill
                                  className="object-cover"
                                  unoptimized
                                />
                                {selectedAiImage === url && (
                                  <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1">
                                    <CheckCircle2 className="h-3 w-3" />
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                    </TabsContent>
                  </Tabs>
                </div>
              </div>
            )}
            {/* {sheetState.type === 'edit-course' && sheetState.language && (
                            // Use the new utility function here as well
                            <div className="space-y-2">
                        <Label htmlFor="ai-image-count">Number of Images</Label>
                        <Select
                          value={n.toString()}
                          onValueChange={(val) => setN(parseInt(val))}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select count" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1 Image</SelectItem>
                            <SelectItem value="2">2 Images</SelectItem>
                            <SelectItem value="3">3 Images</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                                <Label htmlFor="course-language">Language</Label>
                                <Input id="course-language" value={getLanguageDisplayName(sheetState.language)} disabled />
                            </div>
                        )} */}

            {sheetState.type === "add-lesson" && (
              <div className="space-y-6">
                <RadioGroup
                  value={lessonMode}
                  onValueChange={(value: LessonCreationMode) =>
                    setLessonMode(value as LessonCreationMode)
                  }
                  id="lessonMode"
                >
                  <Label htmlFor="lessonMode" className="font-medium">
                    How would you like to create this lesson?
                  </Label>
                  <div className="flex items-center space-x-2 pt-2">
                    <RadioGroupItem value="scratch" id="scratch" />
                    <Label htmlFor="scratch">Create from scratch</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="template" id="template" />
                    <Label htmlFor="template" className="text-muted-foreground">
                      Use a template
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="generate" id="generate" disabled />
                    <Label htmlFor="generate" className="text-muted-foreground">
                      Generate from document
                    </Label>
                  </div>
                </RadioGroup>

                {lessonMode === "scratch" && (
                  <div className="space-y-2">
                    <Label htmlFor="lesson-title">
                      Lesson Title <span className="text-destructive">*</span>
                      {/* Add Lesson (Scratch) Title Counter */}
                      <span
                        className={`float-right text-sm ${newItemTitle.length > MAX_TITLE_LENGTH
                          ? "text-destructive"
                          : "text-muted-foreground"
                          }`}
                      >
                        {newItemTitle.length} / {MAX_TITLE_LENGTH}
                      </span>
                    </Label>
                    <Input
                      id="lesson-title"
                      value={newItemTitle}
                      onChange={(e) => {
                        setNewItemTitle(e.target.value);
                        if (titleError) setTitleError("");
                      }}
                      placeholder="e.g. Understanding Your Audience"
                      maxLength={MAX_TITLE_LENGTH}
                      aria-invalid={!!titleError || newItemTitle.length > MAX_TITLE_LENGTH}
                      aria-describedby={
                        titleError
                          ? "lesson-title-error"
                          : newItemTitle.length > MAX_TITLE_LENGTH
                            ? "lesson-title-length-error"
                            : undefined
                      }
                    />
                    {titleError && (
                      <p id="lesson-title-error" className="mt-1 text-sm text-red-600" role="alert">
                        {titleError}
                      </p>
                    )}
                    {newItemTitle.length > MAX_TITLE_LENGTH && !titleError && (
                      <p id="lesson-title-length-error" className="mt-1 text-sm text-red-600" role="alert">
                        Title cannot exceed {MAX_TITLE_LENGTH} characters.
                      </p>
                    )}
                  </div>
                )}

                {lessonMode === "template" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="lesson-template">
                        Lesson Template{" "}
                        <span className="text-destructive">*</span>
                      </Label>
                      <Select
                        value={selectedTemplateId}
                        onValueChange={setSelectedTemplateId}
                      >
                        <SelectTrigger id="lesson-template">
                          <SelectValue placeholder="Select a template" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none" disabled>
                            Choose a template
                          </SelectItem>
                          {lessonTemplates.map((template) => (
                            <SelectItem key={template.id} value={template.id}>
                              {template.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lesson-template-title">
                        New Lesson Title (Optional)
                      </Label>
                      <Input
                        id="lesson-template-title"
                        value={newItemTitle}
                        onChange={(e) => setNewItemTitle(e.target.value)}
                        placeholder="Overrides template title"
                        maxLength={MAX_TITLE_LENGTH} // Apply limit here too
                      />
                    </div>
                  </div>
                )}

                {lessonMode === "generate" && (
                  <div className="space-y-4">
                    <Label htmlFor="file-upload">Upload Documents</Label>

                    <div
                      className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <UploadCloud className="h-8 w-8 text-muted-foreground" />
                      <p className="mt-2 text-sm text-muted-foreground">
                        Click to upload files (PDF, DOC, PPT)
                      </p>
                      <Input
                        ref={fileInputRef}
                        id="file-upload"
                        type="file"
                        accept=".pdf,.doc,.docx,.ppt,.pptx"
                        multiple
                        className="hidden"
                        onChange={(e) =>
                          setUploadedFiles(Array.from(e.target.files || []))
                        }
                      />
                    </div>
                    {uploadedFiles.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-medium text-sm">Selected files:</h4>
                        <ul className="list-disc list-inside text-sm text-muted-foreground bg-muted/50 rounded-md p-2">
                          {uploadedFiles.map((file, i) => (
                            <li key={i}>{file.name}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="outline" type="button" onClick={closeSheet}>
                Cancel
              </Button>
              {/* Disable button if generating or title is too long */}
              <Button
                type="submit"
                disabled={
                  isSubmitting ||
                  isGenerating ||
                  newItemTitle.length > MAX_TITLE_LENGTH ||
                  (lessonMode === "template" &&
                    (!selectedTemplateId || selectedTemplateId === "none"))
                }
                variant={"secondary"}
              >
                {isGenerating
                  ? "Generating ..."
                  : isSubmitting
                    ? "Saving ..."
                    : sheetState.type?.startsWith("add")
                      ? sheetState.type === "add-lesson"
                        ? "Add Lesson"
                        : "Add"
                      : "Save Changes"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
      {openImageLibrayModal && (
        <ImageLibrary
          isAssetLibraryOpen={openImageLibrayModal}
          setIsAssetLibraryOpen={setOpenImageLibrayModal}
          setNewCourseAssetURL={setNewItemProfileImage}
          setNewCourseAssetId={setNewCourseProfileImageId}
          type="image"
        />
      )}
      <LowCreditModal
        isOpen={lowCreditState.isOpen}
        onClose={() => {
          setLowCreditState(prev => ({ ...prev, isOpen: false }));
          setPendingAction(null);
        }}
        type={lowCreditState.type}
        balance={lowCreditState.balance}
        onConfirm={() => {
          setLowCreditState(prev => ({ ...prev, isOpen: false }));
          if (pendingAction === 'GENERATE_IMAGE') {
            handleGenerateCourseImage(true);
          } else if (pendingAction === 'SAVE_COURSE') {
            handleSheetSubmit(undefined, true);
          }
          setPendingAction(null);
        }}
      />
    </div>
  );
}
