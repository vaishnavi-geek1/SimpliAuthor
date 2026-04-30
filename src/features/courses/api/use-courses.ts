"use client";

import { useMutation, useQuery, useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { createCourse, deleteCourse, listCourses, listCoursesPaged, updateCourse, cloneCourse, createCourseMultipart, createCourseFromTemplateMultipart, getCourseById, getCourseDetails, updateCourseMultipart, updateCourseWithQuery, createCourseTemplate, type CourseDto, type ListCoursesParams, type UpdateCourseArgs, type UpdateCourseQueryArgs, type CreateCourseFromTemplateArgs, getModuleLessonsByCourseId } from "@/features/courses/api/courses.api";

const COURSES_KEY = ["courses"] as const;

export function useCourses() {
  return useQuery({
    queryKey: COURSES_KEY,
    queryFn: () => listCourses(),
  });
}

export function useCourseById(id: string | undefined) {
  return useQuery({
    queryKey: [...COURSES_KEY, 'byId', id],
    queryFn: () => id ? getCourseById(id) : Promise.resolve(null),
    enabled: Boolean(id),
  });
}

export function useCourseDetails(id: string | undefined) {
  return useQuery({
    queryKey: [...COURSES_KEY, 'details', id],
    queryFn: () => id ? getCourseDetails(id) : Promise.resolve(null),
    enabled: Boolean(id),
  });
}

export function useModuleLessonsByCourseId(id: string | undefined) {
  return useQuery({
    queryKey: [...COURSES_KEY, 'module-lessons', id],
    queryFn: () => id ? getModuleLessonsByCourseId(id) : Promise.resolve([]),
    enabled: Boolean(id),
  });
}

export function useCoursesInfinite(initialParams: Omit<ListCoursesParams, 'page'> & { size?: number } = {}) {
  const size = initialParams.size ?? 12;
  const sortBy = initialParams.sortBy ?? 'createdAt';
  const sortDir = initialParams.sortDir ?? 'desc';
  const search = initialParams.search;
  const language = initialParams.language;
  const createdBy = initialParams.createdBy;

  return useInfiniteQuery({
    queryKey: [...COURSES_KEY, 'infinite', { size, sortBy, sortDir, search, language, createdBy }],
    queryFn: async ({ pageParam = 0 }) => {
      const page = Number(pageParam) || 0;
      const { items, total } = await listCoursesPaged({ page, size, sortBy, sortDir, search, language, createdBy });
      return { items, total, page };
    },
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((acc, p) => acc + (p.items?.length ?? 0), 0);
      const total = Number(lastPage.total);
      if (!isNaN(total) && loaded >= total) return undefined;
      const count = lastPage.items?.length ?? 0;
      return count < size ? undefined : (lastPage.page + 1);
    },
    initialPageParam: 0,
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

export function useCreateCourseMultipart() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["courses", "create", "multipart"],
    mutationFn: createCourseMultipart,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COURSES_KEY });
    },
  });
}

export function useCreateCourseFromTemplateMultipart() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["courses", "create", "from-template", "multipart"],
    mutationFn: createCourseFromTemplateMultipart,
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

export function useUpdateCourseMultipart() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["courses", "update", "multipart"],
    mutationFn: (args: UpdateCourseArgs) => updateCourseMultipart(args),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COURSES_KEY });
    },
  });
}

export function useUpdateCourseWithQuery() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["courses", "update", "query"],
    mutationFn: (args: UpdateCourseQueryArgs) => updateCourseWithQuery(args),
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

export function useCloneCourse() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["courses", "clone"],
    mutationFn: (id: string) => cloneCourse(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: COURSES_KEY });
    },
  });
}

export function useCreateCourseTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["courses", "save-as-template"],
    mutationFn: ({ courseId, name, description }: { courseId: string; name: string; description: string }) =>
      createCourseTemplate({ courseId, name, description }),
    onSuccess: () => {
      // Invalidate course templates list queries
      qc.invalidateQueries({ queryKey: ["templates"] });
      qc.invalidateQueries({ queryKey: ["course-templates"] });
    },
  });
}


