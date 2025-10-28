"use client";

import { useQuery, useMutation, useQueryClient, useInfiniteQuery, UseQueryResult, UseMutationResult } from "@tanstack/react-query";
import { getFiles, deleteFile, downloadFile, getFileDetails, FilesListResponse, FileDetailsResponse } from "@/store/feature/api/files";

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

export function useFilesInfinite(size: number = 20, contentType?: string) {
  return useInfiniteQuery({
    queryKey: ["files", "infinite", { size, contentType }],
    queryFn: async ({ pageParam = 1 }) => {
      const page = Number(pageParam) || 1;
      const response = await getFiles(page, size, contentType);
      return {
        items: response.data?.files || [],
        total: response.data?.files?.length || 0,
        totalPages: response.data?.totalPages || 0,
        page,
      };
    },
    getNextPageParam: (lastPage, allPages) => {
      const currentPage = lastPage.page;
      const totalPages = lastPage.totalPages;
      
      // If we've loaded all pages, return undefined
      if (currentPage >= totalPages) return undefined;
      
      // Otherwise, load the next page
      return currentPage + 1;
    },
    initialPageParam: 1,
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

export function useDownloadFile(): UseMutationResult<void, Error, { fileId: string; filename?: string }> {
  return useMutation({
    mutationFn: ({ fileId, filename }) => downloadFile(fileId, filename),
  });
}

export function useFileDetails(): UseMutationResult<FileDetailsResponse, Error, string> {
  return useMutation({
    mutationFn: (fileId: string) => getFileDetails(fileId),
  });
}
