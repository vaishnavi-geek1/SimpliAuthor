import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { CourseDto } from "@/features/courses/api/courses.api";
import {
  useDeleteCourse,
  useCloneCourse,
  useCreateCourseTemplate,
} from "@/features/courses/api/use-courses";

export function useCourseActions(refetch: () => void) {
  const router = useRouter();
  const { toast } = useToast();
  
  const [courseToDelete, setCourseToDelete] = useState<CourseDto | null>(null);

  const deleteCourseMutation = useDeleteCourse();
  const cloneCourseMutation = useCloneCourse();
  const createCourseTemplateMutation = useCreateCourseTemplate();

  const handleEditCourse = (id: string) => {
    router.push(`/courses/${id}`);
  };

  const navigateToCourse = (id: string) => {
    router.push(`/courses/${id}`);
  };

  const handleCloneCourse = async (id: string) => {
    try {
      toast({
        title: "Cloning Course ...",
        description: "This may take a moment.",
      });
      await cloneCourseMutation.mutateAsync(id);
      toast({
        title: "Course Cloned!",
        description: "A copy of the course has been created.",
      });
      refetch();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Clone Failed",
        description: error?.message || "Could not clone searching course.",
      });
    }
  };

  const handleSaveCourseAsTemplate = async (course: CourseDto) => {
    try {
      await createCourseTemplateMutation.mutateAsync({
        courseId: course.id,
        name: course.title,
        description: course.description || "",
      });
      toast({
        title: "Template Saved!",
        description: "The course has been saved as a template.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: error?.message || "There was an error saving as template.",
      });
    }
  };

  const confirmDeleteCourse = (course: CourseDto) => {
    setCourseToDelete(course);
  };

  const handleDeleteCourse = async () => {
    if (!courseToDelete) return;
    try {
      await deleteCourseMutation.mutateAsync(courseToDelete.id);
      toast({
        title: "Course Deleted",
        description: `"${courseToDelete.title}" has been deleted.`,
      });
      setCourseToDelete(null);
      refetch();
    } catch (e: any) {
      toast({
        variant: "destructive",
        title: "Delete Failed",
        description: e?.message || "Unable to delete the course.",
      });
    }
  };

  return {
    courseToDelete,
    setCourseToDelete,
    handleEditCourse,
    handleCloneCourse,
    handleSaveCourseAsTemplate,
    confirmDeleteCourse,
    handleDeleteCourse,
    navigateToCourse,
  };
}
