import Image from "next/image";
import Link from "next/link";
import { Eye, Globe, Pencil, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardDescription, CardTitle } from "@/components/ui/card";
import { getLanguageDisplayName } from "../../utils/course-helpers";
import { CourseDto } from "@/features/courses/api/courses.api";

interface CourseDetailHeaderProps {
  course: CourseDto | null | undefined;
  onEdit: (e: React.MouseEvent) => void;
}

export const CourseDetailHeader = ({ course, onEdit }: CourseDetailHeaderProps) => {
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "";
  const languageDisplayName = getLanguageDisplayName(course?.language);

  return (
    <Card className="mb-8">
      <CardHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap lg:flex-nowrap xl:flex-nowrap flex-row items-start justify-between gap-4">
            <div className="flex flex-wrap lg:flex-nowrap xl:flex-nowrap items-start gap-4">
              {course?.profileImage ? (
                <div className="relative h-24 w-24 flex-shrink-0">
                  <Image
                    src={`${API_BASE_URL}${course?.profileImage}`}
                    alt={course?.title || "Course profile image"}
                    fill
                    className="rounded-md object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    priority
                    unoptimized
                  />
                </div>
              ) : (
                <div className="relative h-24 w-24 flex-shrink-0">
                  <Image
                    src="/polar-lights-5858656_1280.jpg"
                    alt={course?.title || "Course thumbnail"}
                    fill
                    className="rounded-md object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    unoptimized
                    priority
                  />
                </div>
              )}
              <div className="space-y-2">
                <h1 className="text-3xl leading-none font-semibold tracking-tight">
                  {course?.title}
                </h1>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  {languageDisplayName && (
                    <div className="flex items-center gap-1">
                      <Globe className="h-4 w-4" />
                      {languageDisplayName}
                    </div>
                  )}
                  {course?.generatedByAI && (
                    <>
                      <span>|</span>
                      <span className="inline-flex items-center rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-2 py-0.5 text-[10px] text-white font-medium">
                        <Wand2 className="mr-1 h-3 w-3" />
                        AI Generated
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button variant="secondary" asChild>
                <Link
                  href={`/preview/course/${course?.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Eye className="mr-2 h-4 w-4" />
                  Preview Course
                </Link>
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={onEdit}
                aria-label="Edit course"
              >
                <Pencil className="h-4 w-4" />
              </Button>
            </div>
          </div>
          {course?.description && (
            <CardDescription className="text-black leading-relaxed">
              {course?.description}
            </CardDescription>
          )}
        </div>
      </CardHeader>
    </Card>
  );
};
