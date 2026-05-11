import { CourseDto } from "@/features/courses/api/courses.api";
import { CourseCard } from "./course-card";

interface CoursesGridProps {
  courses: CourseDto[];
  navigateToCourse: (id: string) => void;
  handleEditCourse: (id: string) => void;
  handleCloneCourse: (id: string) => void;
  handleSaveCourseAsTemplate: (course: CourseDto) => void;
  confirmDeleteCourse: (course: CourseDto) => void;
}

export const CoursesGrid = ({
  courses,
  navigateToCourse,
  handleEditCourse,
  handleCloneCourse,
  handleSaveCourseAsTemplate,
  confirmDeleteCourse,
}: CoursesGridProps) => {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {courses.map((course, index) => (
        <CourseCard
          key={course.id}
          course={course}
          index={index}
          navigateToCourse={navigateToCourse}
          handleEditCourse={handleEditCourse}
          handleCloneCourse={handleCloneCourse}
          handleSaveCourseAsTemplate={handleSaveCourseAsTemplate}
          confirmDeleteCourse={confirmDeleteCourse}
        />
      ))}
    </div>
  );
};
