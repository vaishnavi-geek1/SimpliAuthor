import { useState, useCallback, useRef } from "react";
import { setLastTrigger } from "@/lib/focus-tracker";

export type SheetType = "add-module" | "edit-module" | "add-lesson" | "edit-course";

export type LessonCreationMode = "scratch" | "generate" | "template";

export type SheetState = {
  open: boolean;
  type: SheetType | null;
  moduleId?: string;
  courseId?: string;
  title?: string;
  description?: string;
  profileImage?: string;
  language?: string;
};

export interface OpenSheetContext {
  moduleId?: string;
  title?: string;
  description?: string;
  profileImage?: string;
  language?: string;
  event?: React.MouseEvent | React.KeyboardEvent;
}

/**
 * Hook for managing the state of various sheets in the course detail page
 */
export function useCourseDetailSheets() {
  const [sheetState, setSheetState] = useState<SheetState>({
    open: false,
    type: null,
  });

  const [newItemTitle, setNewItemTitle] = useState("");
  const [newItemDescription, setNewItemDescription] = useState("");
  const [newItemProfileImage, setNewItemProfileImage] = useState<string | undefined>(undefined);
  const [newItemProfileImageFile, setNewItemProfileImageFile] = useState<File | null>(null);
  const [lessonMode, setLessonMode] = useState<LessonCreationMode>("scratch");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("none");
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [titleError, setTitleError] = useState("");
  const [descriptionError, setDescriptionError] = useState("");
  
  const lastSheetTriggerRef = useRef<HTMLElement | null>(null);

  const openSheet = useCallback((
    type: SheetType,
    context?: OpenSheetContext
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
  }, []);

  const closeSheet = useCallback(() => {
    setSheetState({ open: false, type: null });
    setNewItemTitle("");
    setNewItemDescription("");
    setNewItemProfileImage(undefined);
    setNewItemProfileImageFile(null);
    setUploadedFiles([]);
    setLessonMode("scratch");
    setLessonMode("scratch");
    setSelectedTemplateId("none");
    setTitleError("");
    setDescriptionError("");
  }, []);

  return {
    sheetState,
    newItemTitle,
    setNewItemTitle,
    newItemDescription,
    setNewItemDescription,
    newItemProfileImage,
    setNewItemProfileImage,
    newItemProfileImageFile,
    setNewItemProfileImageFile,
    lessonMode,
    setLessonMode,
    selectedTemplateId,
    setSelectedTemplateId,
    uploadedFiles,
    setUploadedFiles,
    titleError,
    setTitleError,
    descriptionError,
    setDescriptionError,
    lastSheetTriggerRef,
    openSheet,
    closeSheet,
  };
}
