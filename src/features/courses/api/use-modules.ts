"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createModule, getModulesByCourseId, getModuleById, getModulesCountByCourseId, ModuleCountDto, updateModule, type ModuleDto, deleteModule } from "@/features/courses/api/modules.api";

const MODULES_KEY = ["modules"] as const;

export function useModulesByCourse(courseId: string | undefined) {
  return useQuery({
    queryKey: [...MODULES_KEY, "byCourse", courseId],
    queryFn: () => (courseId ? getModulesByCourseId(courseId) : Promise.resolve([] as ModuleDto[])),
    enabled: Boolean(courseId),
  });
}

export function useModuleById(moduleId: string | undefined) {
  return useQuery({
    queryKey: [...MODULES_KEY, "single", moduleId],
    queryFn: () => (moduleId ? getModuleById(moduleId) : Promise.resolve(null as ModuleDto | null)),
    enabled: Boolean(moduleId),
  });
}
export function useModulesCountByCourse(courseId: string | undefined) {

  return useQuery({
    queryKey: [...MODULES_KEY, "byCourse", courseId, "count"],
    queryFn: () => (courseId ? getModulesCountByCourseId(courseId) : Promise.resolve({ moduleCount: 0 } as ModuleCountDto)),
    enabled: Boolean(courseId),
  });
}

export function useCreateModule() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["modules", "create"],
    mutationFn: (payload: Omit<ModuleDto, "id">) => createModule(payload),
    onSuccess: (created) => {
      if (created?.courseId) {
        qc.invalidateQueries({ queryKey: [...MODULES_KEY, "byCourse", created.courseId] });
      } else {
        qc.invalidateQueries({ queryKey: MODULES_KEY });
      }
    },
  });
}

export function useUpdateModule() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["modules", "update"],
    mutationFn: ({ id, payload }: { id: string; payload: Partial<ModuleDto> }) => updateModule(id, payload),
    onSuccess: (updated) => {
        if (updated?.courseId) {
            qc.invalidateQueries({ queryKey: [...MODULES_KEY, "byCourse", updated.courseId] });
          } else {
            qc.invalidateQueries({ queryKey: MODULES_KEY });
          }
    },
  });
} 
export function useDeleteModule() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["modules", "delete"],
    mutationFn: (id: string) => deleteModule(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: MODULES_KEY });
    },
  });
}