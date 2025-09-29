"use client";

import { useMutation } from "@tanstack/react-query";
import { convertToScorm, type ScormVersion } from "@/store/feature/api/scorm";

export function useScormConvert() {
  return useMutation({
    mutationKey: ["scorm", "convert"],
    mutationFn: async ({ file, version }: { file: File; version: ScormVersion }) => {
      return await convertToScorm(file, version);
    },
  });
}


