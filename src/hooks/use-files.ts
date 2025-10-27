"use client";

import { useQuery, useMutation, useQueryClient, UseQueryResult, UseMutationResult } from "@tanstack/react-query";
import { getFiles, deleteFile, FilesListResponse } from "@/store/feature/api/files";

export function useFiles(page: number = 1, size: number = 10, contentType?: string): UseQueryResult<FilesListResponse, Error> {
  return useQuery({
    queryKey: ["files", page, size, contentType],
    queryFn: () => getFiles(page, size, contentType),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    refetchOnReconnect: "always",
  });
}

export function useDeleteFile(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (fileId: string) => deleteFile(fileId),
    onSuccess: () => {
      // Invalidate all files queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ["files"] });
    },
  });
}
