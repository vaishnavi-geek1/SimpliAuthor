"use client";

import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import { listTemplatesPaged, updateTemplate, deleteTemplate, type ListTemplatesParams, type TemplateDto, getTemplateById } from "@/features/templates/api/templates.api";
import { getModulesByTemplateId, type TemplateModuleDto } from "@/features/templates/api/template-modules.api";
import { getTemplateLessonsByModuleId, getTemplateBlocksByLesson, type TemplateLessonDto } from "@/features/templates/api/template-lessons.api";

const TEMPLATES_KEY = ["templates"] as const;

export function useTemplates(params: ListTemplatesParams = {}) {
  const { page = 0, size = 12, search = "" } = params;
  return useQuery({
    queryKey: [...TEMPLATES_KEY, { page, size, ...params }],
    queryFn: () => listTemplatesPaged({ page, size, ...params }),
  });
}
export function useTemplateById(id: string | undefined) {
  return useQuery({
    queryKey: [...TEMPLATES_KEY, 'byId', id],
    queryFn: () => id ? getTemplateById(id) : Promise.resolve(null),
    enabled: Boolean(id),
  });
}

// Aggregated preview data for templates (template meta → modules → lessons)
export function useTemplatePreview(templateId: string | undefined) {
  return useQuery<{ template: TemplateDto; modules: (TemplateModuleDto & { lessons: (TemplateLessonDto & { blocks: any[] })[] })[] } | null>({
    queryKey: [...TEMPLATES_KEY, 'preview', templateId],
    enabled: Boolean(templateId),
    queryFn: async () => {
      if (!templateId) return null;
      const template = await getTemplateById(templateId);
      if (!template) return null;
      const modules = await getModulesByTemplateId(templateId);
      const populated = await Promise.all(
        modules.map(async (m) => {
          const lessons = await getTemplateLessonsByModuleId(String(m.id));
          const lessonsWithBlocks = await Promise.all(
            lessons.map(async (l) => {
              const blocks = await getTemplateBlocksByLesson(String(l.id), { page: 0, size: 100 });
              return { ...l, blocks } as TemplateLessonDto & { blocks: any[] };
            })
          );
          return { ...m, lessons: lessonsWithBlocks } as TemplateModuleDto & { lessons: (TemplateLessonDto & { blocks: any[] })[] };
        })
      );
      return { template, modules: populated };
    },
  });
}
export function useTemplatesInfinite(initialParams: Omit<ListTemplatesParams, 'page'> & { size?: number } = {}) {
  const size = initialParams.size ?? 12;
  const baseParams = { ...initialParams } as ListTemplatesParams;
  return useInfiniteQuery({
    queryKey: [...TEMPLATES_KEY, 'infinite', { size, ...baseParams }],
    queryFn: async ({ pageParam = 0 }) => {
      const page = Number(pageParam) || 0;
      const { items, total } = await listTemplatesPaged({ page, size, ...baseParams });
      return { items, total, page };
    },
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((acc, p) => acc + (p.items?.length ?? 0), 0);
      const total = lastPage.total;
      if (typeof total === 'number' && loaded >= total) return undefined;
      const count = lastPage.items?.length ?? 0;
      return count < size ? undefined : (lastPage.page + 1);
    },
    initialPageParam: 0,
  });
}

export function useUpdateTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["templates", "update"],
    mutationFn: ({ id, name, description }: { id: string; name: string; description: string }) =>
      updateTemplate(id, { name, description }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["templates"] });
    },
  });
}

export function useDeleteTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["templates", "delete"],
    mutationFn: (id: string) => deleteTemplate(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["templates"] });
    },
  });
}


