import { useRef } from "react";
import Link from "next/link";
import { FileText, Pencil, MoreHorizontal, Copy, Save, Trash2, GripVertical } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { setLastTrigger } from "@/lib/focus-tracker";
import { Lesson } from "@/types/course";
import { PopulatedModule } from "../../hooks/use-course-detail";

interface SortableLessonItemProps {
  lesson: Lesson;
  module: PopulatedModule;
  handleEditLesson: (id: string) => void;
  handleCloneLesson: (id: string) => void;
  handleSaveLessonAsTemplate: (id: string, title: string) => void;
  confirmDeleteLesson: (lesson: Lesson, e?: React.MouseEvent | React.KeyboardEvent) => void;
}

export function SortableLessonItem({
  lesson,
  module,
  handleEditLesson,
  handleCloneLesson,
  handleSaveLessonAsTemplate,
  confirmDeleteLesson,
}: SortableLessonItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: lesson.id });
  const triggerRef = useRef<HTMLButtonElement>(null);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between rounded-md p-3 hover:bg-muted/50 ${
        isDragging ? "bg-muted shadow-lg" : ""
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab hover:text-foreground touch-none"
          role="button"
          aria-label="Reorder lesson"
          tabIndex={0}
        >
          <GripVertical className="h-5 w-5 text-muted-foreground/50 hover:text-foreground transition-colors" />
        </div>
        <FileText className="h-5 w-5 text-muted-foreground" />
        <Link href={`/editor/${lesson.id}`}>
          <span className="font-medium cursor-pointer">{lesson.title}</span>
        </Link>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            setLastTrigger(e.currentTarget as HTMLElement);
            handleEditLesson(lesson.id);
          }}
          aria-label="Edit lesson"
        >
          <Pencil className="h-4 w-4" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              ref={triggerRef}
              variant="ghost"
              size="icon"
              aria-label="Lesson actions"
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              className="text-black focus:text-black focus:bg-black/10"
              onClick={() => {
                if (triggerRef.current) setLastTrigger(triggerRef.current);
                handleCloneLesson(lesson.id);
              }}
            >
              <Copy className="mr-2 h-4 w-4" /> Clone
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-black focus:text-black focus:bg-black/10"
              onClick={() => {
                if (triggerRef.current) setLastTrigger(triggerRef.current);
                handleSaveLessonAsTemplate(lesson.id, lesson.title);
              }}
            >
              <Save className="mr-2 h-4 w-4" /> Save as Template
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive focus:bg-destructive/10"
              onClick={() => {
                if (triggerRef.current) setLastTrigger(triggerRef.current);
                confirmDeleteLesson({
                  ...lesson,
                  moduleId: module.id,
                  blocks: [],
                } as Lesson);
              }}
            >
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </li>
  );
}
