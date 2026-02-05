"use client";

import { useMutation } from "@tanstack/react-query";
import { convertToScorm, type ScormVersion, exportCourse, type ExportOptions } from "@/store/feature/api/scorm";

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


