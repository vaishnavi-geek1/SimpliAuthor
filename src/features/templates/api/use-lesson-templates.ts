"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { 
  listLessonTemplates, 
  updateLessonTemplate, 
  deleteLessonTemplate, 
  type LessonTemplatesQuery 
} from "@/features/templates/api/lesson-templates.api";

export const LESSON_TEMPLATES_KEY = ["lesson-templates"] as const;

export function useLessonTemplates(filters?: LessonTemplatesQuery) {
  return useQuery({
    queryKey: [...LESSON_TEMPLATES_KEY, filters ?? {}],
    queryFn: () => listLessonTemplates(filters),
  });
}

export function useUpdateLessonTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["lesson-templates", "update"],
    mutationFn: ({ lessonId, title }: { lessonId: string; title: string }) =>
      updateLessonTemplate(lessonId, { title }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: LESSON_TEMPLATES_KEY });
    },
  });
}

export function useDeleteLessonTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["lesson-templates", "delete"],
    mutationFn: (lessonId: string) => deleteLessonTemplate(lessonId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: LESSON_TEMPLATES_KEY });
    },
  });
}
