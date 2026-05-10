import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import {
  Globe,
  User as UserIcon,
  Edit,
  Wand2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CourseDto } from "@/features/courses/api/courses.api";
import { ModuleCount } from "./module-count";
import { CourseActions } from "./course-actions";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "";

interface CourseCardProps {
  course: CourseDto;
  index: number;
  navigateToCourse: (id: string) => void;
  handleEditCourse: (id: string) => void;
  handleCloneCourse: (id: string) => void;
  handleSaveCourseAsTemplate: (course: CourseDto) => void;
  confirmDeleteCourse: (course: CourseDto) => void;
}

export const CourseCard = ({
  course,
  index,
  navigateToCourse,
  handleEditCourse,
  handleCloneCourse,
  handleSaveCourseAsTemplate,
  confirmDeleteCourse,
}: CourseCardProps) => {
  return (
    <Card className="flex flex-col hover:shadow-md transition-shadow transform transition-transform duration-300 hover:scale-105 hover:shadow-xl">
      <div
        className="flex-grow cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-t-lg"
        tabIndex={0}
        role="button"
        aria-label={`View details for ${course.title}`}
        onClick={(e) => {
          if (e.defaultPrevented) return;
          navigateToCourse(course.id);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            navigateToCourse(course.id);
          }
        }}
      >
        <CardHeader className="p-0 border-r-10 border-l-10 border-t-10 border-b-0 border-transparent rounded-t-lg overflow-hidden">
          <div className="relative aspect-[16/9] w-full bg-muted">
            {(course as any).generatedByAI && (
              <div className="absolute top-2 left-2 z-10">
                <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-none">
                  <Wand2 className="mr-1.5 h-3.5 w-3.5" />
                  AI Generated
                </Badge>
              </div>
            )}
            {course.profileImage ? (
              <Image
                src={`${API_BASE_URL}${course.profileImage}`}
                alt={course.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                priority={index < 4}
                unoptimized
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <Image
                  src="/polar-lights-5858656_1280.jpg"
                  alt="Placeholder image"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  unoptimized
                  priority={index < 4}
                />
              </div>
            )}
          </div>
          <div className="p-6">
            <CardTitle className="truncate pb-1">{course.title}</CardTitle>
            <CardDescription className="line-clamp-2 mt-1 h-10">
              {course.description}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex-grow">
          <div className="text-xs text-muted-foreground space-y-2">
            {(course as any).createdByName && course.createdAt && (
              <div className="flex items-center gap-2">
                <UserIcon className="h-3 w-3" />
                <span>
                  Created by {(course as any).createdByName}{" "}
                  {formatDistanceToNow(
                    new Date(
                      new Date(course.createdAt).getTime() + 19800 * 1000
                    ),
                    { addSuffix: true }
                  )}
                </span>
              </div>
            )}
            {(course as any).updatedByName && course.updatedAt && (
              <div className="flex items-center gap-2">
                <Edit className="h-3 w-3" />
                <span>
                  Modified by {(course as any).updatedByName || "Not Provided"}{" "}
                  {formatDistanceToNow(
                    new Date(
                      new Date(course.updatedAt).getTime() + 19800 * 1000
                    ),
                    { addSuffix: true }
                  )}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </div>
      <CardFooter className="flex justify-between items-center pt-0 px-6 pb-4">
        <div className="flex items-center gap-2">
          <ModuleCount courseId={course.id} />
          {course.language && (
            <Badge variant="outline" className="flex items-center gap-1">
              <Globe className="h-3 w-3" />
              {course.language}
            </Badge>
          )}
        </div>
        <CourseActions
          course={course}
          handleEditCourse={handleEditCourse}
          handleCloneCourse={handleCloneCourse}
          handleSaveCourseAsTemplate={handleSaveCourseAsTemplate}
          confirmDeleteCourse={confirmDeleteCourse}
        />
      </CardFooter>
    </Card>
  );
};
