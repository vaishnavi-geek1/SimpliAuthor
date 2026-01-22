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
import { useToast } from "@/hooks/use-toast";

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
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setLocalBlock(block);
    }
  }, [block, isOpen]);

  const handleApply = () => {
    if (localBlock) {
      // Validation: don't close the sheet if flashcards have empty fields
      if (localBlock.type === "flashcard") {
        const cards = Array.isArray((localBlock as any)?.content?.cards)
          ? (localBlock as any).content.cards
          : Array.isArray((localBlock as any)?.content)
            ? (localBlock as any).content
            : [];

        const emptyIndexes: number[] = [];
        cards.forEach((c: any, idx: number) => {
          const frontEmpty = !String(c?.front ?? "").trim();
          const backEmpty = !String(c?.back ?? "").trim();
          if (frontEmpty || backEmpty) emptyIndexes.push(idx);
        });

        if (emptyIndexes.length > 0) {
          toast({
            variant: "destructive",
            title: "Please fill all flashcards",
            description: `Empty card(s): ${emptyIndexes
              .map((i) => i + 1)
              .join(", ")}.`,
          });
          return; // keep offcanvas open
        }
      }

      // Validation: accordion block – each item must have title and description
      if (localBlock.type === "accordion") {
        const items = Array.isArray((localBlock as any)?.content?.items)
          ? (localBlock as any).content.items
          : [];

        if (items.length === 0) {
          toast({
            variant: "destructive",
            title: "At least one item required",
            description: "Accordion must have at least one item.",
          });
          return;
        }

        const invalidIndexes: number[] = [];
        items.forEach((i: any, idx: number) => {
          const titleEmpty = !String(i?.title ?? "").trim();
          const descEmpty = !String(i?.description ?? "").trim();
          if (titleEmpty || descEmpty) invalidIndexes.push(idx);
        });

        if (invalidIndexes.length > 0) {
          toast({
            variant: "destructive",
            title: "Please complete all accordion items",
            description: `Each item must have a title and description. Check item(s): ${invalidIndexes
              .map((i) => i + 1)
              .join(", ")}.`,
          });
          return;
        }
      }

      // Validation: tab block – each tab must have title and content
      if (localBlock.type === "tab") {
        const tabs = Array.isArray((localBlock as any)?.content?.tabs)
          ? (localBlock as any).content.tabs
          : [];

        if (tabs.length === 0) {
          toast({
            variant: "destructive",
            title: "At least one tab required",
            description: "Tab block must have at least one tab.",
          });
          return;
        }

        const invalidIndexes: number[] = [];
        tabs.forEach((t: any, idx: number) => {
          const titleEmpty = !String(t?.title ?? "").trim();
          const contentEmpty = !String(t?.content ?? "").trim();
          if (titleEmpty || contentEmpty) invalidIndexes.push(idx);
        });

        if (invalidIndexes.length > 0) {
          toast({
            variant: "destructive",
            title: "Please complete all tabs",
            description: `Each tab must have a title and content. Check tab(s): ${invalidIndexes
              .map((i) => i + 1)
              .join(", ")}.`,
          });
          return;
        }
      }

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