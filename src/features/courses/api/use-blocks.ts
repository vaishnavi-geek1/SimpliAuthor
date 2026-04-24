"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getBlocksByLesson, saveBlocks, updateBlocks, type ServerBlock } from "@/features/courses/api/blocks.api";

const BLOCKS_KEY = ["blocks"] as const;

export function useBlocksByLesson(lessonId: string | undefined) {
  return useQuery({
    queryKey: [...BLOCKS_KEY, "byLesson", lessonId],
    queryFn: () => (lessonId ? getBlocksByLesson(lessonId) : Promise.resolve([] as ServerBlock[])),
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
    mutationKey: ["blocks", "save"],
    mutationFn: ({ lessonId, blocks }: { lessonId: string; blocks: ServerBlock[] }) => saveBlocks(lessonId, blocks),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: [...BLOCKS_KEY, "byLesson", variables.lessonId] });
    },
  });
}

export function useUpdateBlocks() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["blocks", "update"],
    mutationFn: ({ lessonId, blocks }: { lessonId: string; blocks: ServerBlock[] }) => updateBlocks(lessonId, blocks),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: [...BLOCKS_KEY, "byLesson", variables.lessonId] });
    },
  });
} 