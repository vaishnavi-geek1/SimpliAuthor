import { Pencil, PlusCircle, Trash2 } from "lucide-react";
import { 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { LessonSortableList } from "./lesson-sortable-list";
import { Lesson } from "@/types/course";
import { PopulatedModule } from "../../hooks/use-course-detail";

interface ModuleItemProps {
  module: PopulatedModule;
  onEditModule: (module: PopulatedModule, e: React.MouseEvent) => void;
  onDeleteModule: (module: PopulatedModule, e: React.MouseEvent) => void;
  onAddLesson: (moduleId: string, e: React.MouseEvent) => void;
  handleReorderLessons: (newLessons: Lesson[], moduleId: string) => void;
  handleEditLesson: (id: string) => void;
  handleCloneLesson: (id: string) => void;
  handleSaveLessonAsTemplate: (id: string, title: string) => void;
  confirmDeleteLesson: (lesson: Lesson, e?: React.MouseEvent | React.KeyboardEvent) => void;
}

export const ModuleItem = ({
  module,
  onEditModule,
  onDeleteModule,
  onAddLesson,
  handleReorderLessons,
  handleEditLesson,
  handleCloneLesson,
  handleSaveLessonAsTemplate,
  confirmDeleteLesson,
}: ModuleItemProps) => {
  return (
    <AccordionItem
      value={module.id}
      key={module.id}
      className="border rounded-lg bg-card"
    >
      <div className="flex items-center w-full p-6">
        <AccordionTrigger
          className="p-0 text-lg font-semibold hover:no-underline flex-1 text-left"
          aria-label={`Toggle module ${module.title}`}
        >
          <span>{module.title}</span>
        </AccordionTrigger>
        <div className="flex items-center gap-2 ml-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              onEditModule(module, e);
            }}
            aria-label="Edit module"
          >
            <Pencil className="h-4 w-4" />
          </Button>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="text-destructive focus:text-destructive focus:bg-destructive/10 hover:bg-destructive/10 hover:text-destructive"
          onClick={(e) => onDeleteModule(module, e)}
          aria-label="Delete module"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <AccordionContent className="p-6 pt-0">
        {module.lessons.length > 0 ? (
          <LessonSortableList
            lessons={module.lessons}
            module={module}
            onReorder={(newItems) => handleReorderLessons(newItems, module.id)}
            handleEditLesson={handleEditLesson}
            handleCloneLesson={handleCloneLesson}
            handleSaveLessonAsTemplate={handleSaveLessonAsTemplate}
            confirmDeleteLesson={confirmDeleteLesson}
          />
        ) : (
          <p className="text-muted-foreground text-center p-4">
            No lessons in this module yet.
          </p>
        )}
        <Button
          variant="secondary"
          size="sm"
          className="mt-4"
          onClick={(e) => onAddLesson(module.id, e)}
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Lesson
        </Button>
      </AccordionContent>
    </AccordionItem>
  );
};
