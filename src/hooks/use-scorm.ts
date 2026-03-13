"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { convertToScorm, uploadScormPolling, getScormPollingStatus, downloadScormPolling, type ScormVersion, exportCourse, type ExportOptions } from "@/store/feature/api/scorm";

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


