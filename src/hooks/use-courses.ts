"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createCourse, deleteCourse, listCourses, updateCourse, type CourseDto } from "@/store/feature/api/courses";

const COURSES_KEY = ["courses"] as const;

export function useCourses() {
  return useQuery({
    queryKey: COURSES_KEY,
    queryFn: () => listCourses(),
  });
}

export function useCreateCourse() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["courses", "create"],
    mutationFn: (payload: Partial<CourseDto>) => createCourse(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COURSES_KEY });
    },
  });
}

export function useUpdateCourse() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["courses", "update"],
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CourseDto> }) => updateCourse(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COURSES_KEY });
    },
  });
}

export function useDeleteCourse() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["courses", "delete"],
    mutationFn: (id: string) => deleteCourse(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COURSES_KEY });
    },
  });
}


