"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ServerBlock } from "@/store/feature/api/blocks";
import { getTemplateBlocksByLesson, saveTemplateBlocks, updateTemplateBlocks } from "@/store/feature/api/templateLessons";

const TEMPLATE_BLOCKS_KEY = ["template-blocks"] as const;

export function useBlocksByLesson(lessonId: string | undefined) {
  return useQuery<ServerBlock[]>({
    queryKey: [...TEMPLATE_BLOCKS_KEY, "byLesson", lessonId],
    queryFn: async () => {
      if (!lessonId) return [] as ServerBlock[];
      const apiBlocks = await getTemplateBlocksByLesson(lessonId);
      return (apiBlocks || []).map((b: any, idx: number) => {
        let parsed: any = b?.contentJson ?? {};
        if (typeof parsed === 'string') {
          try { parsed = JSON.parse(parsed); } catch { parsed = {}; }
        }
        return {
          id: String(b.id),
          type: (b.type || 'TEXT') as ServerBlock["type"],
          content: parsed || {},
          orderIndex: typeof b.orderIndex === 'number' ? b.orderIndex : idx,
        } as ServerBlock;
      });
    },
    enabled: Boolean(lessonId),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnReconnect: "always",
    refetchOnWindowFocus: true,
  });
}

export function useSaveBlocks() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["template-blocks", "save"],
    mutationFn: ({ lessonId, blocks }: { lessonId: string; blocks: ServerBlock[] }) => saveTemplateBlocks(lessonId, blocks),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: [...TEMPLATE_BLOCKS_KEY, "byLesson", variables.lessonId] });
    },
  });
}

export function useUpdateBlocks() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["template-blocks", "update"],
    mutationFn: ({ lessonId, blocks }: { lessonId: string; blocks: ServerBlock[] }) => updateTemplateBlocks(lessonId, blocks),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: [...TEMPLATE_BLOCKS_KEY, "byLesson", variables.lessonId] });
    },
  });
}


