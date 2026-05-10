import { useMemo } from "react";
import { useParams } from "next/navigation";
import { useCourseById } from "@/features/courses/api/use-courses";
import { useModulesByCourse } from "@/features/courses/api/use-modules";
import { useLessonsByModules } from "@/features/courses/api/use-lessons";
import { Lesson, Module } from "@/types/course";
import { ModuleDto } from "@/features/courses/api/modules.api";
import { LessonDto } from "@/features/courses/api/lessons.api";

export type PopulatedModule = Module & { lessons: Lesson[] };

/**
 * Hook for fetching and managing course detail data
 */
export function useCourseDetail() {
  const params = useParams();
  const courseIdParam = params.courseId;
  const courseId = typeof courseIdParam === "string" ? courseIdParam : undefined;

  // Fetch course data
  const { data: apiCourse, isLoading: isCourseLoading } = useCourseById(courseId);

  // Fetch modules for the course
  const { data: apiModules, isLoading: isModulesLoading } = useModulesByCourse(courseId);

  // Extract module IDs to fetch lessons
  const moduleIds = useMemo(() => (apiModules || []).map((m) => m.id as string), [apiModules]);

  // Fetch lessons for all modules
  const lessonsQueries = useLessonsByModules(moduleIds);

  // Combined loading state
  const isLoading = useMemo(() => 
    isCourseLoading || 
    isModulesLoading || 
    lessonsQueries.some((q) => q.isLoading),
    [isCourseLoading, isModulesLoading, lessonsQueries]
  );

  // Populate modules with their respective lessons
  const modules = useMemo<PopulatedModule[]>(() => {
    if (!apiModules || apiModules.length === 0) return [];
    
    return (apiModules as ModuleDto[]).map((m, idx) => {
      const lessonsResult = lessonsQueries[idx];
      const lessons = (lessonsResult?.data || []).map((l: LessonDto) => ({
        id: l.id,
        moduleId: m.id,
        title: l.title,
        orderIndex: l.orderIndex,
        blocks: l.blocks || [],
      })) as Lesson[];

      return {
        id: m.id,
        courseId: m.courseId,
        title: m.title,
        orderIndex: m.orderIndex,
        lessons,
      } as PopulatedModule;
    });
  }, [apiModules, lessonsQueries]);

  return {
    courseId,
    course: apiCourse,
    modules,
    isLoading,
  };
}
