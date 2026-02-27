import { useState, useEffect } from "react";
import { Block, Lesson } from "@/types/course";
import BlockEditor from "./blockEditor";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetDescription,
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
  isPending = false,
}: {
  lesson: Lesson | null;
  block: Block | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onBlockUpdate: (updatedBlock: Block) => void;
  onLessonUpdate: (updatedLesson: Lesson) => void;
  onUploadingChange?: (isUploading: boolean) => void;
  isPending?: boolean;
}) {
  const [localBlock, setLocalBlock] = useState<Block | null>(block);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setLocalBlock(block);
    }
  }, [block, isOpen]);

  const saveBlock = (silent: boolean = false) => {
    if (localBlock) {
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
          if (!silent) {
            toast({
              variant: "destructive",
              title: "Please fill all flashcards",
              description: `Empty card(s): ${emptyIndexes
                .map((i) => i + 1)
                .join(", ")}.`,
            });
          }
          // if silent (auto-save on close), we might still want to save valid parts or just abort?
          // If invalid, we probably shouldn't save corrupted state over potential previous state.
          // BUT, for "default items" case, they are valid.
          return false;
        }
      }

      if (localBlock.type === "accordion") {
        const items = Array.isArray((localBlock as any)?.content?.items)
          ? (localBlock as any).content.items
          : [];

        if (items.length === 0) {
          // Allow saving empty if it was already empty? No, we want defaults.
          // If it sends defaults, length is > 0.
          if (!silent) {
            toast({
              variant: "destructive",
              title: "At least one item required",
              description: "Accordion must have at least one item.",
            });
          }
          return false;
        }

        const invalidIndexes: number[] = [];
        items.forEach((i: any, idx: number) => {
          const titleEmpty = !String(i?.title ?? "").trim();
          const descEmpty = !String(i?.description ?? "").trim();
          if (titleEmpty || descEmpty) invalidIndexes.push(idx);
        });

        if (invalidIndexes.length > 0) {
          if (!silent) {
            toast({
              variant: "destructive",
              title: "Please complete all accordion items",
              description: `Each item must have a title and description. Check item(s): ${invalidIndexes
                .map((i) => i + 1)
                .join(", ")}.`,
            });
          }
          return false;
        }
      }

      if (localBlock.type === "tabs") {
        const tabs = Array.isArray((localBlock as any)?.content?.tabs)
          ? (localBlock as any).content.tabs
          : [];

        if (tabs.length === 0) {
          if (!silent) {
            toast({
              variant: "destructive",
              title: "At least one tab required",
              description: "Tab block must have at least one tab.",
            });
          }
          return false;
        }

        const invalidIndexes: number[] = [];
        tabs.forEach((t: any, idx: number) => {
          const titleEmpty = !String(t?.title ?? "").trim();
          const contentEmpty = !String(t?.content ?? "").trim();
          if (titleEmpty || contentEmpty) invalidIndexes.push(idx);
        });

        if (invalidIndexes.length > 0) {
          if (!silent) {
            toast({
              variant: "destructive",
              title: "Please complete all tabs",
              description: `Each tab must have a title and content. Check tab(s): ${invalidIndexes
                .map((i) => i + 1)
                .join(", ")}.`,
            });
          }
          return false;
        }
      }

      if (localBlock.type === "quiz") {
        const questions = Array.isArray((localBlock as any)?.content)
          ? (localBlock as any).content
          : [];

        if (questions.length === 0) {
          if (!silent) {
            toast({
              variant: "destructive",
              title: "At least one question required",
              description: "Quiz must have at least one question.",
            });
          }
          return false;
        }

        const invalidQuestions: number[] = [];
        questions.forEach((q: any, idx: number) => {
          const questionEmpty = !String(q.question ?? "").trim();
          let itemsEmpty = false;

          if (q.quizType === "drag-and-drop") {
            const targets = Array.isArray(q.targetItems) ? q.targetItems : [];
            const draggables = Array.isArray(q.draggableItems)
              ? q.draggableItems
              : [];

            const hasEmptyTarget = targets.some(
              (t: any) => !String(t.label ?? "").trim()
            );
            const hasEmptyDraggable = draggables.some(
              (d: any) => !String(d.label ?? "").trim()
            );

            if (hasEmptyTarget || hasEmptyDraggable) {
              itemsEmpty = true;
            }
          } else if (q.quizType === "single-choice" || q.quizType === "multiple-choice") {
            const options = Array.isArray(q.options) ? q.options : [];
            if (options.some((o: string) => !String(o).trim())) {
              itemsEmpty = true;
            }
          }

          if (questionEmpty || itemsEmpty) {
            invalidQuestions.push(idx);
          }
        });

        if (invalidQuestions.length > 0) {
          if (!silent) {
            toast({
              variant: "destructive",
              title: "Please complete all questions",
              description: `Questions must have text and all options/choices must be filled. Check question(s): ${invalidQuestions
                .map((i) => i + 1)
                .join(", ")}.`,
            });
          }
          return false;
        }
      }

      onBlockUpdate(localBlock);
      if (!silent) {
        onOpenChange(false);
      }
      return true;
    }
    return false;
  };

  const handleApply = () => {
    saveBlock(false);
  };

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          if (!isPending) {
            saveBlock(true);
          }
        }
        onOpenChange(open);
      }}
    >
      <SheetContent className="w-full sm:max-w-md lg:max-w-lg overflow-y-auto flex flex-col">
        <SheetHeader className="mb-4">
          <SheetTitle>Block Settings</SheetTitle>
          <SheetDescription className="sr-only">
            Configure settings for the selected block.
          </SheetDescription>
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
          <Button variant={"secondary"} onClick={handleApply}>
            {isPending ? "Add Block" : "Update"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}