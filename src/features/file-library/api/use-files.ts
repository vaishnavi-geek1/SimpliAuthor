"use client";

import { useQuery, useMutation, useQueryClient, useInfiniteQuery, UseQueryResult, UseMutationResult } from "@tanstack/react-query";
import { getFiles, deleteFile, downloadFile, getFileDetails, FilesListResponse, FileDetailsResponse, FilesQueryFilters, updateFile, UpdateFileRequest, getContentTypes, ContentTypeResponse } from "@/features/file-library/api/files.api";
import { getActiveUsers, ActiveUsersResponse } from "@/features/users/api/users.api";

export function useFiles(page: number = 1, size: number = 10, contentType?: string, filters?: FilesQueryFilters): UseQueryResult<FilesListResponse, Error> {
  return useQuery({
    queryKey: ["files", page, size, contentType, filters],
    queryFn: () => getFiles(page, size, contentType, filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    refetchOnReconnect: "always",
  });
}

export function useFilesInfinite(size: number = 10, contentType?: string, filters?: FilesQueryFilters) {
  return useInfiniteQuery({
    queryKey: ["files", "infinite", { size, contentType, filters }],
    queryFn: async ({ pageParam = 0 }) => {
      const page = Number(pageParam) || 0;
      // getFiles expects 1-based page and converts to 0-based internally.
      // Our infinite paging is 0-based, so pass page + 1 here so the API receives the correct next page.
      const response = await getFiles(page + 1, size, contentType, filters);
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

      // If we've loaded all pages (0-indexed), return undefined
      if (currentPage >= totalPages - 1) return undefined;

      // Otherwise, load the next page
      return currentPage + 1;
    },
    initialPageParam: 0,
  });
}

export function useFileInfinite(size: number = 10, contentType?: string, filters?: FilesQueryFilters) {
  return useInfiniteQuery({
    queryKey: ["files", "infinite", { size, contentType, filters }],
    queryFn: async ({ pageParam = 0 }) => {
      const page = Number(pageParam) || 0;
      const response = await getFiles(page + 1, size, contentType, filters);

      const data = response?.data;
      const totalPages = data?.totalPages ?? 0;
      const hasNext = totalPages > 0 ? page < totalPages - 1 : false;

      return {
        items: data?.files || [],
        hasNext,
        currentPage: page,
        totalPages,
      };
    },
    getNextPageParam: (lastPage) => {
      if (lastPage.hasNext) {
        return lastPage.currentPage + 1;
      }
      return undefined;
    },
    initialPageParam: 0,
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

export function useUpdateFile(): UseMutationResult<void, Error, UpdateFileRequest> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateFileRequest) => updateFile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["files"] });
    },
  });
}

export function useContentTypes(pattern?: string): UseQueryResult<ContentTypeResponse, Error> {
  return useQuery({
    queryKey: ["contentTypes", pattern],
    queryFn: () => getContentTypes(pattern),
    staleTime: 30 * 60 * 1000, // 30 minutes - content types don't change often
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    refetchOnReconnect: "always",
  });
}

export function useActiveUsers(): UseQueryResult<ActiveUsersResponse, Error> {
  return useQuery({
    queryKey: ["activeUsers"],
    queryFn: () => getActiveUsers(),
    staleTime: 5 * 60 * 1000,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    refetchOnReconnect: "always",
  });
}
