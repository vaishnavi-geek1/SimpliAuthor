import { Block, Lesson } from "@/types/course";
import BlockEditor from "./blockEditor";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export default function BlockSettings({
  lesson,
  block,
  isOpen,
  onOpenChange,
  onBlockUpdate,
  onLessonUpdate,
  onUploadingChange,
}: {
  lesson: Lesson | null;
  block: Block | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onBlockUpdate: (updatedBlock: Block) => void;
  onLessonUpdate: (updatedLesson: Lesson) => void;
  onUploadingChange?: (isUploading: boolean) => void;
}) {
  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md lg:max-w-lg overflow-y-auto">
        <SheetHeader className="mb-4">
          <SheetTitle>Block Settings</SheetTitle>
        </SheetHeader>
        {lesson && block ? (
          <BlockEditor
            lesson={lesson}
            block={block}
            onBlockUpdate={onBlockUpdate}
            onLessonUpdate={onLessonUpdate}
            onUploadingChange={onUploadingChange}
          />
        ) : (
          <div className="flex h-full items-center justify-center rounded-md border border-dashed p-8 text-center text-muted-foreground">
            <p>Select a block to edit its settings</p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}