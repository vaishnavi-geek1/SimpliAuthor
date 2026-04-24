"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getModulesByTemplateId,
  createTemplateModule,
  updateTemplateModule,
  deleteTemplateModule,
  type TemplateModuleDto,
  getTemplateModuleById,
} from "@/features/templates/api/template-modules.api";

const TEMPLATE_MODULES_KEY = ["template-modules"] as const;

export function useTemplateModulesByTemplate(templateId: string | undefined) {
  return useQuery({
    queryKey: [...TEMPLATE_MODULES_KEY, { templateId }],
    queryFn: () => (templateId ? getModulesByTemplateId(templateId) : Promise.resolve([])),
    enabled: Boolean(templateId),
  });
}

export function useCreateTemplateModule() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["template-modules", "create"],
    mutationFn: ({ templateId, payload }: { templateId: string; payload: Omit<TemplateModuleDto, "id"> }) => 
      createTemplateModule(templateId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: TEMPLATE_MODULES_KEY });
    },
  });
}

export function useUpdateTemplateModule() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["template-modules", "update"],
    mutationFn: ({ id, payload }: { id: string; payload: Partial<TemplateModuleDto> }) =>
      updateTemplateModule(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: TEMPLATE_MODULES_KEY });
    },
  });
}

export function useDeleteTemplateModule() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["template-modules", "delete"],
    mutationFn: (id: string) => deleteTemplateModule(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: TEMPLATE_MODULES_KEY });
    },
  });
}
export function useTemplateModuleById(moduleId: string | undefined) {
  return useQuery({
    queryKey: [...TEMPLATE_MODULES_KEY, "single", moduleId],
    queryFn: () => (moduleId ? getTemplateModuleById(moduleId) : Promise.resolve(null as TemplateModuleDto | null)),
    enabled: Boolean(moduleId),
  });
}


