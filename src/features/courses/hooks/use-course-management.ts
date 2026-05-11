import { useState, useMemo } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { useCoursesInfinite } from "@/features/courses/api/use-courses";
import { CourseDto } from "@/features/courses/api/courses.api";

interface UseCourseManagementProps {
  pageSize?: number;
}

export function useCourseManagement({ pageSize = 12 }: UseCourseManagementProps = {}) {
  const [view, setView] = useState<"grid" | "table">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortKey, setSortKey] = useState("createdAt:desc");
  const [selectedLanguage, setSelectedLanguage] = useState("all");
  const [selectedCreator, setSelectedCreator] = useState("all");

  const sortBy = useMemo(() => sortKey.split(":")[0] || "createdAt", [sortKey]);
  const sortDir = useMemo(
    () => (sortKey.split(":")[1] as "asc" | "desc") || "desc",
    [sortKey]
  );

  const debouncedSearch = useDebounce(searchQuery, 500);

  const infinite = useCoursesInfinite({
    size: pageSize,
    sortBy,
    sortDir,
    search: debouncedSearch.trim() || undefined,
    language: selectedLanguage !== "all" ? selectedLanguage : undefined,
    createdBy: selectedCreator !== "all" ? selectedCreator : undefined,
  });

  const courses = useMemo(
    () => infinite.data?.pages.flatMap((page) => page.items || []) || [],
    [infinite.data]
  );

  const coursesCount = (infinite as any)?.data?.pages?.[0]?.total || 0;
  const isLoading = infinite.isLoading || infinite.isFetching;

  const uniqueLanguages = useMemo(() => {
    const languages = new Set<string>();
    courses.forEach((course) => {
      if (course.language) languages.add(course.language);
    });
    return Array.from(languages).sort();
  }, [courses]);

  const uniqueCreators = useMemo(() => {
    const creatorsMap = new Map<string, string>();
    courses.forEach((course) => {
      if (course.createdBy && course.createdByName) {
        creatorsMap.set(course.createdBy, course.createdByName);
      }
    });
    return Array.from(creatorsMap.entries())
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [courses]);

  return {
    view,
    setView,
    searchQuery,
    setSearchQuery,
    sortKey,
    setSortKey,
    selectedLanguage,
    setSelectedLanguage,
    selectedCreator,
    setSelectedCreator,
    courses,
    coursesCount,
    isLoading,
    infinite,
    uniqueLanguages,
    uniqueCreators,
  };
}
