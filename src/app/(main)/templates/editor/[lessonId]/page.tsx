"use client";

import { useParams } from "next/navigation";
import { type Block } from "@/types/course";
import { useBlocksByLesson, useSaveBlocks, useUpdateBlocks } from "@/features/templates/api/use-template-blocks";
import { useTemplateLessonById } from "@/features/templates/api/use-template-lessons";
import { useTemplateModuleById } from "@/features/templates/api/use-template-modules";
import { useTemplateById } from "@/features/templates/api/use-templates";
import { deleteTemplateBlock } from "@/features/templates/api/template-lessons.api";
import dynamic from 'next/dynamic';

const LessonEditor = dynamic(
  () => import('@/features/editor/components/LessonEditor'),
  { ssr: false }
);

export default function TemplateEditorPage() {
  const params = useParams();
  const { lessonId } = params;

  const { data: serverBlocks, isLoading: blocksLoading } = useBlocksByLesson(
    typeof lessonId === "string" ? lessonId : undefined
  );

  const saveBlocksMutation = useSaveBlocks();
  const updateBlocksMutation = useUpdateBlocks();

  const { data: lessonMeta } = useTemplateLessonById(
    typeof lessonId === "string" ? lessonId : undefined
  );

  const { data: module } = useTemplateModuleById(lessonMeta?.moduleId as string);
  const { data: course } = useTemplateById(module?.templateId as string);

  const isSaving = Boolean(
    updateBlocksMutation?.isPending || saveBlocksMutation?.isPending
  );

  const breadcrumbs = [
    { label: "Templates", href: "/templates" },
    ...(course && "id" in course && "name" in course
      ? [{ label: (course as any).name, href: `/templates/${course.id}` }]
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
    await deleteTemplateBlock(serverId);
  };

  return (
    <LessonEditor
      lessonId={String(lessonId)}
      lessonTitle={lessonMeta?.title || "Title"}
      breadcrumbs={breadcrumbs}
      backUrl={`/templates/${course?.id || ""}`}
      backLabel="Back to Templates"
      previewUrl={`/templates/preview/${lessonId}`}
      serverBlocks={serverBlocks}
      blocksLoading={blocksLoading}
      isSaving={isSaving}
      onSaveBlocks={handleSaveBlocks}
      onUpdateBlocks={handleUpdateBlocks}
      onDeleteBlock={handleDeleteBlock}
      isLessonTemplate={true}
    />
  );
}
