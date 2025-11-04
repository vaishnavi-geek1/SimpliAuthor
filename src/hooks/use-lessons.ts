"use client";

import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { cloneLessonApi, createLesson, createLessonFromTemplateApi, deleteLesson, getLessonsByModuleId, saveLessonAsTemplateApi, type LessonDto, getLessonById, type LessonMetaDto } from "@/store/feature/api/lessons";
import { listLessonTemplates, updateLessonTemplate, deleteLessonTemplate, type LessonTemplateDto, type LessonTemplatesQuery } from "@/store/feature/api/lesson-templates";

const LESSONS_KEY = ["lessons"] as const;

export function useLessonById(id: string | undefined) {
  return useQuery({
    queryKey: [...LESSONS_KEY, "byId", id],
    queryFn: () => (id ? getLessonById(id) : Promise.resolve(null as LessonMetaDto | null)),
    enabled: Boolean(id),
  });
}

export function useLessonsByModule(moduleId: string | undefined) {
  return useQuery({
    queryKey: [...LESSONS_KEY, "byModule", moduleId],
    queryFn: () => (moduleId ? getLessonsByModuleId(moduleId) : Promise.resolve([] as LessonDto[])),
    enabled: Boolean(moduleId),
  });
}

// Convenience: fetch lessons for multiple modules
export function useLessonsByModules(moduleIds: string[]) {
  return useQueries({
    queries: moduleIds.map((id) => ({
      queryKey: [...LESSONS_KEY, "byModule", id],
      queryFn: () => getLessonsByModuleId(id),
      enabled: Boolean(id),
    })),
  });
}

export function useCreateLessonFromTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["lessons", "create", "from-template"],
    mutationFn: (payload: { moduleId: string; templateId: string; title?: string }) => createLessonFromTemplateApi(payload),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: [...LESSONS_KEY, "byModule", created.moduleId] });
    },
  });
}

export function useCreateLesson() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["lessons", "create"],
    mutationFn: (payload: Omit<LessonDto, "id">) => createLesson(payload),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: [...LESSONS_KEY, "byModule", created.moduleId] });
    },
  });
}

export function useDeleteLesson() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["lessons", "delete"],
    mutationFn: ({ id }: { id: string }) => deleteLesson(id),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: LESSONS_KEY });
    },
  });
}

export function useCloneLesson() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["lessons", "clone"],
    mutationFn: ({ id }: { id: string }) => cloneLessonApi(id),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: [...LESSONS_KEY, "byModule", created.moduleId] });
    },
  });
}

export function useSaveLessonAsTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["lessons", "save-as-template"],
    mutationFn: ({ lessonId, name, description }: { lessonId: string; name: string; description: string }) =>
      saveLessonAsTemplateApi({ lessonId, name, description }),
    onSuccess: () => {
      // Invalidate lesson templates list queries
      qc.invalidateQueries({ queryKey: ["lesson-templates"] });
      qc.invalidateQueries({ queryKey: LESSON_TEMPLATES_KEY });
    },
  });
}

const LESSON_TEMPLATES_KEY = ["lesson-templates"] as const;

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