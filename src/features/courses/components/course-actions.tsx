import { useRef } from "react";
import { useRouter } from "next/navigation";
import {
  MoreHorizontal,
  BookOpen,
  Trash2,
  Download,
  Copy,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TooltipProvider } from "@/components/ui/tooltip";
import { setLastTrigger } from "@/lib/focus-tracker";
import { CourseDto } from "@/features/courses/api/courses.api";

interface CourseActionsProps {
  course: CourseDto;
  handleEditCourse: (id: string) => void;
  handleCloneCourse: (id: string) => void;
  handleSaveCourseAsTemplate: (course: CourseDto) => void;
  confirmDeleteCourse: (course: CourseDto) => void;
}

export const CourseActions = ({
  course,
  handleEditCourse,
  handleCloneCourse,
  handleSaveCourseAsTemplate,
  confirmDeleteCourse,
}: CourseActionsProps) => {
  const router = useRouter();
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <TooltipProvider>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            ref={triggerRef}
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={(e) => e.stopPropagation()}
            aria-label="Course actions"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10"
            onClick={() => {
              if (triggerRef.current) setLastTrigger(triggerRef.current);
              handleEditCourse(course.id);
            }}
          >
            <BookOpen className="mr-2 h-4 w-4" />
            Open Course
          </DropdownMenuItem>

          <DropdownMenuItem
            className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10"
            onClick={() => {
              if (triggerRef.current) setLastTrigger(triggerRef.current);
              router.push(`/courses/export/${course.id}`);
            }}
          >
            <Download className="mr-2 h-4 w-4" />
            Export
          </DropdownMenuItem>

          <DropdownMenuItem
            className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10"
            onClick={() => {
              if (triggerRef.current) setLastTrigger(triggerRef.current);
              handleCloneCourse(course.id);
            }}
          >
            <Copy className="mr-2 h-4 w-4" />
            Clone
          </DropdownMenuItem>

          <DropdownMenuItem
            className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10"
            onClick={() => {
              if (triggerRef.current) setLastTrigger(triggerRef.current);
              handleSaveCourseAsTemplate(course);
            }}
          >
            <Save className="mr-2 h-4 w-4" />
            Save as Template
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive focus:text-destructive focus:bg-destructive/10"
            onClick={() => {
              if (triggerRef.current) setLastTrigger(triggerRef.current);
              confirmDeleteCourse(course);
            }}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </TooltipProvider>
  );
};
