"use client";

import { useParams } from "next/navigation";
import { type Block } from "@/types/course";
import { useBlocksByLesson, useSaveBlocks, useUpdateBlocks } from "@/features/courses/api/use-blocks";
import { useLessonById } from "@/features/courses/api/use-lessons";
import { useModuleById } from "@/features/courses/api/use-modules";
import { useCourseById } from "@/features/courses/api/use-courses";
import { deleteBlock } from "@/features/courses/api/blocks.api";
import dynamic from "next/dynamic";

const LessonEditor = dynamic(
  () => import("@/features/editor/components/LessonEditor"),
  { ssr: false }
);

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
