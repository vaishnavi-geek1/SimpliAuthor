"use client";

import { useParams } from "next/navigation";
import { type Block } from "@/types/course";
import { useBlocksByLesson, useSaveBlocks, useUpdateBlocks } from "@/hooks/use-blocks";
import { useLessonById } from "@/hooks/use-lessons";
import { useModuleById } from "@/hooks/use-modules";
import { useCourseById } from "@/hooks/use-courses";
import { deleteBlock } from "@/store/feature/api/blocks";
import LessonEditor from "@/components/editor/LessonEditor";

export default function EditorPage() {
  const params = useParams();
  const { lessonId } = params;

  const { data: serverBlocks, isLoading: blocksLoading } = useBlocksByLesson(
    typeof lessonId === "string" ? lessonId : undefined
  );

  const saveBlocksMutation = useSaveBlocks();
  const updateBlocksMutation = useUpdateBlocks();

  const { data: lessonMeta } = useLessonById(
    typeof lessonId === "string" ? lessonId : undefined
  );

  const { data: module } = useModuleById(lessonMeta?.moduleId as string);
  const { data: course } = useCourseById(module?.courseId as string);

  const isSaving = Boolean(
    updateBlocksMutation?.isPending || saveBlocksMutation?.isPending
  );

  const breadcrumbs = [
    { label: "My Courses", href: "/courses" },
    ...(course && "id" in course && "name" in course
      ? [{ label: (course as any).name, href: `/courses/${course.id}` }]
      : []),
    ...(lessonMeta ? [{ label: lessonMeta.title }] : []),
  ];

  const handleSaveBlocks = async (blocks: any[]) => {
    await saveBlocksMutation.mutateAsync({
      lessonId: String(lessonId),
      blocks,
    });
  };

  const handleUpdateBlocks = async (blocks: any[]) => {
    await updateBlocksMutation.mutateAsync({
      lessonId: String(lessonId),
      blocks,
    });
  };

  const handleDeleteBlock = async (serverId: string) => {
    await deleteBlock(serverId);
  };

  return (
    <LessonEditor
      lessonId={String(lessonId)}
      lessonTitle={lessonMeta?.title || "Lesson Title"}
      breadcrumbs={breadcrumbs}
      backUrl={`/courses/${course?.id || ""}`}
      backLabel="Back to Course"
      previewUrl={`/preview/${lessonId}`}
      serverBlocks={serverBlocks}
      blocksLoading={blocksLoading}
      isSaving={isSaving}
      onSaveBlocks={handleSaveBlocks}
      onUpdateBlocks={handleUpdateBlocks}
      onDeleteBlock={handleDeleteBlock}
    />
  );
}
