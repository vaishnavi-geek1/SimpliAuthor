"use client";

import { useMutation } from "@tanstack/react-query";
import { convertToScorm, type ScormVersion, exportCourse, type ExportOptions } from "@/store/feature/api/scorm";

export function useScormConvert() {
  return useMutation({
    mutationKey: ["scorm", "convert"],
    mutationFn: async ({ file, version }: { file: File; version: ScormVersion }) => {
      return await convertToScorm(file, version);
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


