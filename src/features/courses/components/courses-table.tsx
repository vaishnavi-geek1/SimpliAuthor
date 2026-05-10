import { Globe, Wand2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CourseDto } from "@/features/courses/api/courses.api";
import { ModuleCount } from "./module-count";
import { CourseActions } from "./course-actions";

interface CoursesTableProps {
  courses: CourseDto[];
  navigateToCourse: (id: string) => void;
  handleEditCourse: (id: string) => void;
  handleCloneCourse: (id: string) => void;
  handleSaveCourseAsTemplate: (course: CourseDto) => void;
  confirmDeleteCourse: (course: CourseDto) => void;
}

export const CoursesTable = ({
  courses,
  navigateToCourse,
  handleEditCourse,
  handleCloneCourse,
  handleSaveCourseAsTemplate,
  confirmDeleteCourse,
}: CoursesTableProps) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead className="hidden lg:table-cell">Description</TableHead>
          <TableHead className="hidden md:table-cell">Modified Date</TableHead>
          <TableHead className="hidden md:table-cell">Modified By</TableHead>
          <TableHead className="hidden md:table-cell">Language</TableHead>
          <TableHead>Modules</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {courses.map((course) => (
          <TableRow key={course.id}>
            <TableCell
              className="font-medium cursor-pointer"
              onClick={() => navigateToCourse(course.id)}
            >
              <div className="text-sm leading-5">
                <span className="whitespace-normal break-words">
                  {course.title}
                </span>

                {(course as any).generatedByAI && (
                  <span className="inline-flex items-center ml-2 align-baseline rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-2 text-[10px] text-white">
                    <Wand2 className="mr-1 h-3 w-3" />
                    AI Generated
                  </span>
                )}
              </div>
            </TableCell>
            <TableCell
              className="hidden lg:table-cell max-w-sm truncate cursor-pointer"
              onClick={() => navigateToCourse(course.id)}
            >
              {course.description}
            </TableCell>
            <TableCell className="hidden md:table-cell text-muted-foreground">
              {course.updatedAt ? new Date(course.updatedAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              }) : "N/A"}
            </TableCell>
            <TableCell className="hidden md:table-cell text-muted-foreground">
              {course.updatedByName}
            </TableCell>
            <TableCell className="hidden md:table-cell">
              {course.language && (
                <Badge
                  variant="outline"
                  className="flex items-center gap-1 w-fit"
                >
                  <Globe className="h-3 w-3" />
                  {course.language}
                </Badge>
              )}
            </TableCell>
            <TableCell
              className="cursor-pointer"
              onClick={() => navigateToCourse(course.id)}
            >
              <ModuleCount courseId={course.id} />
            </TableCell>
            <TableCell className="text-right">
              <CourseActions
                course={course}
                handleEditCourse={handleEditCourse}
                handleCloneCourse={handleCloneCourse}
                handleSaveCourseAsTemplate={handleSaveCourseAsTemplate}
                confirmDeleteCourse={confirmDeleteCourse}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
