import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { SortableLessonItem } from "./sortable-lesson-item";
import { Lesson } from "@/types/course";
import { PopulatedModule } from "../../hooks/use-course-detail";

interface LessonSortableListProps {
  lessons: Lesson[];
  module: PopulatedModule;
  onReorder: (newOrder: Lesson[]) => void;
  handleEditLesson: (id: string) => void;
  handleCloneLesson: (id: string) => void;
  handleSaveLessonAsTemplate: (id: string, title: string) => void;
  confirmDeleteLesson: (lesson: Lesson, e?: React.MouseEvent | React.KeyboardEvent) => void;
}

export function LessonSortableList({
  lessons,
  module,
  onReorder,
  handleEditLesson,
  handleCloneLesson,
  handleSaveLessonAsTemplate,
  confirmDeleteLesson,
}: LessonSortableListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = lessons.findIndex((item) => item.id === active.id);
      const newIndex = lessons.findIndex((item) => item.id === over?.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const newItems = arrayMove(lessons, oldIndex, newIndex);
        onReorder(newItems);
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={lessons.map((l) => l.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className="space-y-2">
          {lessons.map((lesson) => (
            <SortableLessonItem
              key={lesson.id}
              lesson={lesson}
              module={module}
              handleEditLesson={handleEditLesson}
              handleCloneLesson={handleCloneLesson}
              handleSaveLessonAsTemplate={handleSaveLessonAsTemplate}
              confirmDeleteLesson={confirmDeleteLesson}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
