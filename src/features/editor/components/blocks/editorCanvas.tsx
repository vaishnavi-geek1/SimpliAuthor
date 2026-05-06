import { Lesson, Block, BlockType } from "@/types/course";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, useSortable, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import SortableBlockItem from "./common/SortableBlockItem";

export default function EditorCanvas({
  lesson,
  selectedBlockId,
  onSelectBlock,
  onRemoveBlock,
  onAddBlock,
  onBlockUpdate,
  onSortEnd,
  loadingBlocks,
}: {
  lesson: Lesson;
  selectedBlockId: string | null;
  onSelectBlock: (blockId: string) => void;
  onRemoveBlock: (blockId: string) => void;
  onAddBlock: (type: BlockType, index: number) => void;
  onBlockUpdate: (updatedBlock: Block) => void;
  onSortEnd: (event: DragEndEvent) => void;
  loadingBlocks?: Set<string>;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  if (!lesson || !lesson.blocks) {
    return (
      <div className="flex-1 rounded-lg bg-background p-8 shadow-inner overflow-auto relative flex items-center justify-center">
        <p>Error: Lesson data is invalid.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 rounded-lg bg-background p-4 md:p-8 shadow-inner overflow-auto relative">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onSortEnd}
      >
        <SortableContext
          items={lesson.blocks.map((b) => b.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-0">
            {lesson.blocks.map((block, index) => (
              <SortableBlockItem
                key={block.id}
                index={index}
                block={block}
                stepNumber={lesson.blocks
                  .slice(0, index + 1)
                  .filter(
                    (b) =>
                      b.type === "step-marker" || b.type === "STEP_MARKER"
                  ).length}
                onSelectBlock={onSelectBlock}
                onRemoveBlock={onRemoveBlock}
                onAddBlock={onAddBlock}
                onBlockUpdate={onBlockUpdate}
                selectedBlockId={selectedBlockId}
                loadingBlocks={loadingBlocks}
                totalBlocks={lesson.blocks.length}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      {/* {lesson.blocks.length <= 1 && (
           <div className="text-center">
               <AddBlockMenu 
                  onAddBlock={(type) => onAddBlock(type, 1)}
                  trigger={
                      <Button>
                          <PlusCircle className="mr-2 h-4 w-4" />
                          Insert block here
                      </Button>
                  }
              />
           </div>
        )} */}
    </div>
  );
}