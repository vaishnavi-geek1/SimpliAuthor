"use client";

import { useParams } from "next/navigation";
import { LessonPreview } from "@/features/templates/components/LessonPreview";

export default function PreviewPage() {
  const params = useParams();
  const { lessonId } = params;

  if (typeof lessonId !== "string") {
    return null;
  }

  return <LessonPreview lessonId={lessonId} />;
}
