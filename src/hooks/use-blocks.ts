"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getBlocksByLesson, saveBlocks, type ServerBlock } from "@/store/feature/api/blocks";

const BLOCKS_KEY = ["blocks"] as const;

export function useBlocksByLesson(lessonId: string | undefined) {
  return useQuery({
    queryKey: [...BLOCKS_KEY, "byLesson", lessonId],
    queryFn: () => (lessonId ? getBlocksByLesson(lessonId) : Promise.resolve([] as ServerBlock[])),
    enabled: Boolean(lessonId),
  });
}

export function useSaveBlocks() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["blocks", "save"],
    mutationFn: (blocks: ServerBlock[]) => saveBlocks(blocks),
    onSuccess: (_data, variables) => {
      // Invalidate any lesson lists that might depend on blocks
      const lessonId = variables?.[0]?.id?.split?.("_")?.[0];
      qc.invalidateQueries({ queryKey: BLOCKS_KEY });
      if (lessonId) qc.invalidateQueries({ queryKey: [...BLOCKS_KEY, "byLesson", lessonId] });
    },
  });
} 