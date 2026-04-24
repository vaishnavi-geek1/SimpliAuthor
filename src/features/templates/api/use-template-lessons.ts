"use client";

import { useMutation, useQuery, useQueryClient, useQueries } from "@tanstack/react-query";
import {
  getTemplateLessonsByModuleId,
  createTemplateLesson,
  deleteTemplateLesson,
  type TemplateLessonDto,
  getTemplateLessonById,
} from "@/features/templates/api/template-lessons.api";

const TEMPLATE_LESSONS_KEY = ["template-lessons"] as const;

export function useTemplateLessonsByModule(moduleId: string | undefined) {
  return useQuery({
    queryKey: [...TEMPLATE_LESSONS_KEY, { moduleId }],
    queryFn: () => (moduleId ? getTemplateLessonsByModuleId(moduleId) : Promise.resolve([])),
    enabled: Boolean(moduleId),
  });
}

export function useCreateTemplateLesson() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["template-lessons", "create"],
    mutationFn: ({ moduleId, payload }: { moduleId: string; payload: Omit<TemplateLessonDto, "id"> }) => 
      createTemplateLesson(moduleId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: TEMPLATE_LESSONS_KEY });
    },
  });
}

export function useDeleteTemplateLesson() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["template-lessons", "delete"],
    mutationFn: (id: string) => deleteTemplateLesson(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: TEMPLATE_LESSONS_KEY });
    },
  });
}

// Convenience: fetch lessons for multiple template modules
export function useTemplateLessonsByModules(moduleIds: string[]) {
  return useQueries({
    queries: moduleIds.map((id) => ({
      queryKey: [...TEMPLATE_LESSONS_KEY, "byModule", id],
      queryFn: () => getTemplateLessonsByModuleId(id),
      enabled: Boolean(id),
    })),
  });
}
export function useTemplateLessonById(id: string | undefined) {
  return useQuery({
    queryKey: [...TEMPLATE_LESSONS_KEY, "byId", id],
    queryFn: () => (id ? getTemplateLessonById(id) : Promise.resolve(null as any)),
    enabled: Boolean(id),
  });
}


