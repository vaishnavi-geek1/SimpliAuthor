import { Accordion } from "@/components/ui/accordion";
import { ModuleItem } from "./module-item";
import { Lesson } from "@/types/course";
import { PopulatedModule } from "../../hooks/use-course-detail";

interface ModuleAccordionProps {
  modules: PopulatedModule[];
  onEditModule: (module: PopulatedModule, e: React.MouseEvent) => void;
  onDeleteModule: (module: PopulatedModule, e: React.MouseEvent) => void;
  onAddLesson: (moduleId: string, e: React.MouseEvent) => void;
  handleReorderLessons: (newLessons: Lesson[], moduleId: string) => void;
  handleEditLesson: (id: string) => void;
  handleCloneLesson: (id: string) => void;
  handleSaveLessonAsTemplate: (id: string, title: string) => void;
  confirmDeleteLesson: (lesson: Lesson, e?: React.MouseEvent | React.KeyboardEvent) => void;
}

export const ModuleAccordion = ({
  modules,
  ...props
}: ModuleAccordionProps) => {
  return (
    <Accordion
      type="multiple"
      defaultValue={modules.map((m) => m.id)}
      className="w-full space-y-4"
    >
      {modules.map((module) => (
        <ModuleItem 
          key={module.id} 
          module={module} 
          {...props} 
        />
      ))}
    </Accordion>
  );
};
