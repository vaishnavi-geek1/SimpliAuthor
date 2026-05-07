import { useState } from "react";
import { Lesson, Block, BlockType } from "@/types/course";
import { arrayMove } from "@dnd-kit/sortable";
import { DragEndEvent } from "@dnd-kit/core";
import { useToast } from "@/hooks/use-toast";
import { getInitialBlockContent } from "@/features/editor/utils/block-normalization";

export const useBlockOperations = (
    lesson: Lesson | null,
    setLesson: React.Dispatch<React.SetStateAction<Lesson | null>>,
    setIsDirty: (dirty: boolean) => void,
    setSelectedBlockId: (id: string | null) => void,
    setIsSettingsOpen: (open: boolean) => void,
    onDeleteBlock: (serverId: string) => Promise<void>
) => {
    const { toast } = useToast();
    const [pendingBlock, setPendingBlock] = useState<Block | null>(null);
    const [pendingBlockIndex, setPendingBlockIndex] = useState<number | null>(null);
    const [blockToDelete, setBlockToDelete] = useState<{ id: string; serverId?: string } | null>(null);

    const handleAddBlock = (type: BlockType, index: number) => {
        const newBlock: Block = {
            id: `blk-${crypto.randomUUID()}`,
            type,
            content: getInitialBlockContent(type),
        } as any;
        setPendingBlock(newBlock);
        setPendingBlockIndex(index);
    };

    const confirmAddBlock = (updatedBlock: Block) => {
        if (!lesson || pendingBlockIndex === null) return;
        setLesson((prev) => {
            if (!prev) return null;
            const updatedBlocks = [...prev.blocks];
            updatedBlocks.splice(pendingBlockIndex, 0, updatedBlock);
            return { ...prev, blocks: updatedBlocks };
        });
        setPendingBlock(null);
        setPendingBlockIndex(null);
        setIsDirty(true);
        setSelectedBlockId(updatedBlock.id);
        setIsSettingsOpen(false);
    };

    const cancelAddBlock = () => {
        setPendingBlock(null);
        setPendingBlockIndex(null);
    };

    const handleRemoveBlock = (blockId: string) => {
        if (!lesson) return;
        const blockToRemove = lesson.blocks.find((b) => b.id === blockId);
        if (!blockToRemove) return;

        if (blockToRemove.type === "TITLE") {
            toast({
                variant: "destructive",
                title: "Action not allowed",
                description: "The title block cannot be deleted.",
            });
            return;
        }

        setBlockToDelete({
            id: blockId,
            serverId: (blockToRemove as any)?.serverId,
        });
    };

    const confirmDeleteBlock = async () => {
        if (!blockToDelete || !lesson) return;

        try {
            if (blockToDelete.serverId) {
                await onDeleteBlock(blockToDelete.serverId);
                toast({
                    title: "Block Deleted",
                    description: "The block has been deleted from the server.",
                });
            }

            setLesson((prev) => {
                if (!prev) return null;
                const updatedBlocks = prev.blocks.filter((b) => b.id !== blockToDelete.id);
                setIsDirty(true);
                return { ...prev, blocks: updatedBlocks };
            });

            setSelectedBlockId(null);
            setIsSettingsOpen(false);

            if (!blockToDelete.serverId) {
                toast({
                    title: "Block Removed",
                    description: "The unsaved block has been removed.",
                });
            }
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Delete Failed",
                description: error?.message || "Could not delete the block.",
            });
        } finally {
            setBlockToDelete(null);
        }
    };

    const handleBlockUpdate = (updatedBlock: Block) => {
        setLesson((prev) => {
            if (!prev) return null;
            const updatedBlocks = prev.blocks.map((b) =>
                b.id === updatedBlock.id ? updatedBlock : b
            );
            setIsDirty(true);
            return { ...prev, blocks: updatedBlocks };
        });
    };

    const handleSortEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (lesson && over && active.id !== over.id) {
            const oldIndex = lesson.blocks.findIndex((b) => b.id === active.id);
            const newIndex = lesson.blocks.findIndex((b) => b.id === over.id);

            if (
                lesson.blocks[oldIndex].type === "TITLE" ||
                lesson.blocks[newIndex].type === "TITLE"
            ) {
                toast({
                    variant: "destructive",
                    title: "Action not allowed",
                    description: "The title block cannot be moved.",
                });
                return;
            }

            const newBlocks = arrayMove(lesson.blocks, oldIndex, newIndex);
            setLesson({ ...lesson, blocks: newBlocks });
            setIsDirty(true);
        }
    };

    return {
        pendingBlock,
        pendingBlockIndex,
        blockToDelete,
        setBlockToDelete,
        handleAddBlock,
        confirmAddBlock,
        cancelAddBlock,
        handleRemoveBlock,
        confirmDeleteBlock,
        handleBlockUpdate,
        handleSortEnd,
    };
};
