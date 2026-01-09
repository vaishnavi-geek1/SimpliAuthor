import { useState, useEffect } from "react";
import { Block, Lesson } from "@/types/course";
import BlockEditor from "./blockEditor";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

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
  const [localBlock, setLocalBlock] = useState<Block | null>(block);

  useEffect(() => {
    if (isOpen) {
      setLocalBlock(block);
    }
  }, [block, isOpen]);

  const handleApply = () => {
    if (localBlock) {
      onBlockUpdate(localBlock);
      onOpenChange(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md lg:max-w-lg overflow-y-auto flex flex-col">
        <SheetHeader className="mb-4">
          <SheetTitle>Block Settings</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto">
          {lesson && localBlock ? (
            <BlockEditor
              lesson={lesson}
              block={localBlock}
              onBlockUpdate={setLocalBlock}
              onLessonUpdate={onLessonUpdate}
              onUploadingChange={onUploadingChange}
            />
          ) : (
            <div className="flex h-full items-center justify-center rounded-md border border-dashed p-8 text-center text-muted-foreground">
              <p>Select a block to edit its settings</p>
            </div>
          )}
        </div>
        <SheetFooter className="mt-6 flex-row justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant={"secondary"} onClick={handleApply}>Update</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}