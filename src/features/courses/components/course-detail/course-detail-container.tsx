"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { LowCreditModal } from "@/components/common/LowCreditModal";
import ImageLibrary from "@/features/file-library/components/ImageLibrary";
import { getLastTrigger } from "@/lib/focus-tracker";

import { useCourseDetail } from "../../hooks/use-course-detail";
import { useCourseDetailSheets } from "../../hooks/use-course-detail-sheets";
import { useCourseMutations } from "../../hooks/use-course-mutations";
import { useLessonTemplates } from "@/features/templates/api/use-lesson-templates";

import { CourseDetailHeader } from "./course-detail-header";
import { CourseContentHeader } from "./course-content-header";
import { ModuleAccordion } from "./module-accordion";
import { DeleteConfirmDialogs } from "./delete-confirm-dialogs";
import { CourseEditSheet } from "./sheets/course-edit-sheet";
import { ModuleSheet } from "./sheets/module-sheet";
import { LessonSheet } from "./sheets/lesson-sheet";

const MAX_TITLE_LENGTH = 120;
const MAX_DESC_LENGTH = 1000;

export const CourseDetailContainer = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Data hook
  const { courseId, course, modules, isLoading } = useCourseDetail();
  const { data: lessonTemplates = [] } = useLessonTemplates();

  // Sheets state hook
  const {
    sheetState,
    newItemTitle,
    setNewItemTitle,
    newItemDescription,
    setNewItemDescription,
    newItemProfileImage,
    setNewItemProfileImage,
    newItemProfileImageFile,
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
  } = useCourseDetailSheets();

  // Shared state for AI generation (not in useCourseDetailSheets because it's more "action" oriented)
  const [activeTab, setActiveTab] = useState("upload");
  const [aiImagePrompt, setAiImagePrompt] = useState("");
  const [aiImageSize, setAiImageSize] = useState<"256x256" | "512x512" | "1024x1024">("512x512");
  const [n, setN] = useState<number>(1);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [sessionId, setSessionId] = useState<string>("");
  const [selectedAiImage, setSelectedAiImage] = useState<string | null>(null);
  const [openImageLibraryModal, setOpenImageLibraryModal] = useState(false);

  // Mutations hook
  const {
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
  } = useCourseMutations({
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
  });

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
          description: "Update the title, description, and profile image for your course.",
        };
      default:
        return { title: "", description: "" };
    }
  };

  const sheetInfo = getSheetInfo();

  if (isLoading) {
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

  if (!course) {
    return (
      <div className="container-fluid mx-auto p-4 md:p-8 text-center">
        <h1 className="text-2xl font-bold">Course Not Found</h1>
        <p className="text-muted-foreground">The course you are looking for does not exist.</p>
      </div>
    );
  }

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

      <CourseDetailHeader 
        course={course} 
        onEdit={(e) => openSheet("edit-course", {
          title: course.title,
          description: course.description || "",
          profileImage: course.profileImage,
          language: course.language,
          event: e,
        })} 
      />

      <CourseContentHeader 
        moduleCount={modules.length} 
        onAddModule={(e) => openSheet("add-module", { event: e })} 
      />

      <ModuleAccordion
        modules={modules}
        onEditModule={(module, e) => openSheet("edit-module", {
          moduleId: module.id,
          title: module.title,
          event: e,
        })}
        onDeleteModule={(module, e) => setModuleToDelete(module)}
        onAddLesson={(moduleId, e) => openSheet("add-lesson", { moduleId, event: e })}
        handleReorderLessons={handleReorderLessons}
        handleEditLesson={handleEditLesson}
        handleCloneLesson={handleCloneLesson}
        handleSaveLessonAsTemplate={handleSaveLessonAsTemplate}
        confirmDeleteLesson={(lesson) => setLessonToDelete(lesson)}
      />

      <DeleteConfirmDialogs
        lessonToDelete={lessonToDelete}
        moduleToDelete={moduleToDelete}
        isDeleting={isDeleting}
        onCancelLesson={() => setLessonToDelete(null)}
        onConfirmLesson={handleDeleteLesson}
        onCancelModule={() => setModuleToDelete(null)}
        onConfirmModule={handleDeleteModule}
      />

      <Sheet open={sheetState.open} onOpenChange={(open) => !open && closeSheet()}>
        <SheetContent
          className="sm:max-w-lg overflow-y-auto"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            const focusTarget = lastSheetTriggerRef.current || getLastTrigger();
            if (focusTarget && document.body.contains(focusTarget)) {
              requestAnimationFrame(() => focusTarget.focus());
            }
          }}
        >
          <SheetHeader>
            <SheetTitle>{sheetInfo.title}</SheetTitle>
            <SheetDescription>{sheetInfo.description}</SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSheetSubmit} className="grid gap-4 py-4">
            {sheetState.type === "edit-course" && (
              <CourseEditSheet
                newItemTitle={newItemTitle}
                setNewItemTitle={setNewItemTitle}
                newItemDescription={newItemDescription}
                setNewItemDescription={setNewItemDescription}
                newItemProfileImage={newItemProfileImage}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                aiImagePrompt={aiImagePrompt}
                setAiImagePrompt={setAiImagePrompt}
                n={n}
                setN={setN}
                aiImageSize={aiImageSize}
                setAiImageSize={setAiImageSize}
                isGenerating={isGenerating}
                generatedImages={generatedImages}
                selectedAiImage={selectedAiImage}
                setSelectedAiImage={setSelectedAiImage}
                setNewItemProfileImage={setNewItemProfileImage}
                handleGenerateCourseImage={() => handleGenerateCourseImage()}
                setOpenImageLibraryModal={setOpenImageLibraryModal}
                titleError={titleError}
                setTitleError={setTitleError}
                descriptionError={descriptionError}
                setDescriptionError={setDescriptionError}
                maxTitleLength={MAX_TITLE_LENGTH}
                maxDescLength={MAX_DESC_LENGTH}
              />
            )}

            {(sheetState.type === "add-module" || sheetState.type === "edit-module") && (
              <ModuleSheet
                newItemTitle={newItemTitle}
                setNewItemTitle={setNewItemTitle}
                titleError={titleError}
                setTitleError={setTitleError}
                maxTitleLength={MAX_TITLE_LENGTH}
              />
            )}

            {sheetState.type === "add-lesson" && (
              <LessonSheet
                lessonMode={lessonMode}
                setLessonMode={setLessonMode}
                newItemTitle={newItemTitle}
                setNewItemTitle={setNewItemTitle}
                titleError={titleError}
                setTitleError={setTitleError}
                maxTitleLength={MAX_TITLE_LENGTH}
                lessonTemplates={lessonTemplates}
                selectedTemplateId={selectedTemplateId}
                setSelectedTemplateId={setSelectedTemplateId}
                uploadedFiles={uploadedFiles}
                setUploadedFiles={setUploadedFiles}
                fileInputRef={fileInputRef}
              />
            )}

            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="outline" type="button" onClick={closeSheet}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  isSubmitting ||
                  isGenerating ||
                  newItemTitle.length > MAX_TITLE_LENGTH ||
                  (lessonMode === "template" && (!selectedTemplateId || selectedTemplateId === "none"))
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

      {openImageLibraryModal && (
        <ImageLibrary
          isAssetLibraryOpen={openImageLibraryModal}
          setIsAssetLibraryOpen={setOpenImageLibraryModal}
          setNewCourseAssetURL={setNewItemProfileImage}
          setNewCourseAssetId={() => {}} // This should be handled if needed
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
};
