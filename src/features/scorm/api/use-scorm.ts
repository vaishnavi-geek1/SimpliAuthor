"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import {
  convertToScorm,
  uploadScormPolling,
  getScormPollingStatus,
  downloadScormPolling,
  uploadScormEditor,
  getScormEditorSlide,
  getScormEditorImages,
  getScormEditorAudios,
  getScormEditorVideos,
  uploadScormEditorMedia,
  saveScormEditorSlideBlocks,
  exportScormEditorSession,
  downloadScormEditorSession,
  previewScormEditorSession,
  type ScormVersion,
  exportCourse,
  type ExportOptions
} from "@/features/scorm/api/scorm.api";


export function useUploadScormPolling() {
  return useMutation({
    mutationKey: ["scorm", "uploadPolling"],
    mutationFn: async ({ file, version, edition }: { file: File; version: ScormVersion; edition?: string }) => {
      return await uploadScormPolling(file, version, edition);
    },
  });
}

export function useScormPollingStatus(jobId: string | null) {
  return useQuery({
    queryKey: ["scorm", "pollingStatus", jobId],
    queryFn: async () => {
      if (!jobId) throw new Error("jobId is required");
      return await getScormPollingStatus(jobId);
    },
    enabled: !!jobId,
    refetchInterval: (query) => {
      // @ts-ignore
      const status = query.state?.data?.data?.status;
      if (status === 'COMPLETED' || status === 'FAILED') {
          return false;
      }
      return 3000; // 3 seconds
    }
  });
}

export function useDownloadScormPolling() {
    return useMutation({
        mutationKey: ["scorm", "downloadPolling"],
        mutationFn: async (jobId: string) => {
            return await downloadScormPolling(jobId);
        }
    });
}

export function useUploadScormEditor() {
  return useMutation({
    mutationKey: ["scorm", "editor", "upload"],
    mutationFn: async (file: File) => {
      return await uploadScormEditor(file);
    },
  });
}

export function useScormEditorSlide(sessionId: string | null, slideId: number | null) {
  return useQuery({
    queryKey: ["scorm", "editor", "slide", sessionId, slideId],
    queryFn: async () => {
      if (!sessionId || slideId === null) throw new Error("Missing sessionId or slideId");
      return await getScormEditorSlide(sessionId, slideId);
    },
    enabled: !!sessionId && slideId !== null,
  });
}

export function useScormEditorImages(sessionId: string | null) {
  return useQuery({
    queryKey: ["scorm", "editor", "images", sessionId],
    queryFn: async () => {
      if (!sessionId) throw new Error("Missing sessionId");
      return await getScormEditorImages(sessionId);
    },
    enabled: !!sessionId,
  });
}

export function useScormEditorAudios(sessionId: string | null) {
  return useQuery({
    queryKey: ["scorm", "editor", "audios", sessionId],
    queryFn: async () => {
      if (!sessionId) throw new Error("Missing sessionId");
      return await getScormEditorAudios(sessionId);
    },
    enabled: !!sessionId,
  });
}

export function useScormEditorVideos(sessionId: string | null) {
  return useQuery({
    queryKey: ["scorm", "editor", "videos", sessionId],
    queryFn: async () => {
      if (!sessionId) throw new Error("Missing sessionId");
      return await getScormEditorVideos(sessionId);
    },
    enabled: !!sessionId,
  });
}

export function useScormConvert() {
  return useMutation({
    mutationKey: ["scorm", "convert"],
    mutationFn: async ({ file, version, edition }: { file: File; version: ScormVersion; edition?: string }) => {
      return await convertToScorm(file, version, edition);
    },
  });
}

export function useExportCourse() {
  return useMutation({
    mutationKey: ["scorm", "exportCourse"],
    mutationFn: async ({ courseId, options }: { courseId: string; options: ExportOptions }) => {
      return await exportCourse(courseId, options);
    },
  });
}

export function useUploadScormEditorMedia() {
  return useMutation({
    mutationKey: ["scorm", "editor", "media", "upload"],
    mutationFn: async ({ sessionId, mediaId, file }: { sessionId: string; mediaId: string; file: File }) => {
      return await uploadScormEditorMedia(sessionId, mediaId, file);
    },
  });
}

export function useSaveScormEditorSlideBlocks() {
  return useMutation({
    mutationKey: ["scorm", "editor", "slides", "save"],
    mutationFn: async ({
      sessionId,
      slideId,
      blocks,
    }: {
      sessionId: string;
      slideId: number;
      blocks: { blockId: number; type: string; content: string; displayType?: string }[];
    }) => {
      return await saveScormEditorSlideBlocks(sessionId, slideId, blocks);
    },
  });
}

export function useExportScormEditor() {
  return useMutation({
    mutationKey: ["scorm", "editor", "export"],
    mutationFn: async (sessionId: string) => {
      return await exportScormEditorSession(sessionId);
    },
  });
}

export function useDownloadScormEditor() {
  return useMutation({
    mutationKey: ["scorm", "editor", "download"],
    mutationFn: async (sessionId: string) => {
      return await downloadScormEditorSession(sessionId);
    },
  });
}

export function usePreviewScormEditor() {
  return useMutation({
    mutationKey: ["scorm", "editor", "preview"],
    mutationFn: async (sessionId: string) => {
      return await previewScormEditorSession(sessionId);
    },
  });
}
