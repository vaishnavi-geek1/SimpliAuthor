import { useEffect, useState, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Lesson, Block } from "@/types/course";
import { useToast } from "@/hooks/use-toast";
import { 
    normalizeServerBlocks, 
    makeBlockPayload 
} from "@/features/editor/utils/block-normalization";
import { validateLessonBlocks } from "@/features/editor/utils/block-validation";
import { 
    readCheckpointAuthoringDraft, 
    writeCheckpointAuthoringDraft 
} from "@/lib/checkpointUtils";
import { getBlocksByLesson } from "@/features/courses/api/blocks.api";
import { getTemplateBlocksByLesson } from "@/features/templates/api/template-lessons.api";
import { useEditorNavigation } from "./use-editor-navigation";
import { useBlockOperations } from "./use-block-operations";

export interface UseLessonEditorProps {
    lessonId: string;
    backUrl: string;
    previewUrl: string;
    serverBlocks: any[] | undefined;
    blocksLoading: boolean;
    isSaving: boolean;
    onSaveBlocks: (payload: any[]) => Promise<void>;
    onUpdateBlocks: (payload: any[]) => Promise<void>;
    onDeleteBlock: (serverId: string) => Promise<void>;
    isLessonTemplate?: boolean;
}

export const useLessonEditor = ({
    lessonId,
    backUrl,
    previewUrl,
    serverBlocks,
    blocksLoading,
    isSaving,
    onSaveBlocks,
    onUpdateBlocks,
    onDeleteBlock,
    isLessonTemplate = false,
}: UseLessonEditorProps) => {
    const { toast } = useToast();
    const router = useRouter();
    const [lesson, setLesson] = useState<Lesson | null>(null);
    const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [loading, setLoading] = useState(true);
    const [checkpointSlideoutError, setCheckpointSlideoutError] = useState<string | null>(null);
    const [loadingBlocks] = useState<Set<string>>(new Set());

    const isBusy = isSaving || isUploading;

    // Initialization logic
    useEffect(() => {
        if (blocksLoading) return;
        
        const checkpointDraft = readCheckpointAuthoringDraft(lessonId);
        const normalized = normalizeServerBlocks(serverBlocks || [], checkpointDraft);
        
        const model: Lesson = {
            id: lessonId,
            moduleId: "unknown",
            title: "Untitled Lesson",
            blocks: normalized,
        } as any;

        setLesson(model);
        setLoading(false);
    }, [lessonId, serverBlocks, blocksLoading]);

    const {
        showExitDialog,
        handleBack,
        confirmExit,
        cancelExit,
    } = useEditorNavigation(isDirty, backUrl);

    const {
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
    } = useBlockOperations(
        lesson,
        setLesson,
        setIsDirty,
        setSelectedBlockId,
        setIsSettingsOpen,
        onDeleteBlock
    );

    const handleSave = async () => {
        if (isBusy || !lesson) return;

        // Validation
        const validation = validateLessonBlocks(lesson.blocks);
        if (!validation.isValid) {
            if (validation.blockId) {
                setSelectedBlockId(validation.blockId);
                setIsSettingsOpen(true);
            }
            toast({
                variant: "destructive",
                title: validation.errorTitle,
                description: validation.errorDescription,
            });
            return;
        }

        // Save checkpoint drafts
        const checkpointDraft = lesson.blocks.reduce<Record<string, { hintText: string }>>((acc, block, index) => {
            if (block.type === "CHECKPOINT") {
                acc[block.id] = { hintText: (block.content as any)?.hintText || "" };
            }
            return acc;
        }, {});
        writeCheckpointAuthoringDraft(lessonId, checkpointDraft);

        try {
            const currentBlocks = [...lesson.blocks];
            const newBlocks = currentBlocks.filter(b => !(b as any).serverId);
            const existingBlocks = currentBlocks.filter(b => (b as any).serverId);
            
            // 1. If there are new blocks, create them first
            if (newBlocks.length > 0) {
                const newPayload = newBlocks.map((b) => {
                    const idx = currentBlocks.findIndex(cb => cb.id === b.id);
                    return makeBlockPayload(b, idx + 1, true);
                });
                await onSaveBlocks(newPayload);
                
                // 2. Fetch the latest blocks from the server to get the new IDs
                const refreshedServerBlocks = isLessonTemplate 
                    ? await getTemplateBlocksByLesson(lessonId)
                    : await getBlocksByLesson(lessonId);
                
                // 3. Map the new server IDs back to our local blocks to preserve order
                // We match by type and content since we don't have a better unique identifier
                // but we only do this for blocks that didn't have a serverId before.
                const newServerBlocks = refreshedServerBlocks.filter(rb => 
                    !existingBlocks.some(eb => (eb as any).serverId === rb.id)
                );

                const updatedBlocks = currentBlocks.map(localBlock => {
                    if ((localBlock as any).serverId) return localBlock;
                    
                    // Find a match in newServerBlocks
                    const matchIndex = newServerBlocks.findIndex(nsb => 
                        nsb.type === localBlock.type
                        // Note: content might be slightly different after normalization, 
                        // but it's the best we have.
                    );
                    
                    if (matchIndex !== -1) {
                        const match = newServerBlocks.splice(matchIndex, 1)[0];
                        return { ...localBlock, serverId: match.id };
                    }
                    return localBlock;
                });

                // 4. Final bulk update for the entire lesson using the newly acquired IDs in correct order
                const finalPayload = updatedBlocks.map((b, idx) => makeBlockPayload(b, idx + 1));
                await onUpdateBlocks(finalPayload);
                setLesson(prev => prev ? { ...prev, blocks: updatedBlocks as Block[] } : null);
            } else {
                // 3. If all blocks have IDs, just do a bulk update
                const payload = currentBlocks.map((b, idx) => makeBlockPayload(b, idx + 1));
                await onUpdateBlocks(payload);
            }
            
            setIsDirty(false);
            toast({
                title: "Success",
                description: "Lesson saved successfully.",
            });

            // Redirect to preview
            router.push(previewUrl);
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Save Failed",
                description: error?.message || "Could not save the lesson.",
            });
        }
    };

    const handleLessonUpdate = (updatedLesson: Partial<Lesson>) => {
        setLesson((prev) => (prev ? { ...prev, ...updatedLesson } : null));
        setIsDirty(true);
    };

    const selectedBlock = useMemo(() => 
        lesson?.blocks.find((b) => b.id === selectedBlockId) || null,
    [lesson?.blocks, selectedBlockId]);

    return {
        lesson,
        loading: loading || blocksLoading,
        isDirty,
        isBusy,
        isUploading,
        setIsUploading,
        selectedBlockId,
        setSelectedBlockId,
        selectedBlock,
        isSettingsOpen,
        setIsSettingsOpen,
        checkpointSlideoutError,
        setCheckpointSlideoutError,
        loadingBlocks,
        
        // Navigation
        showExitDialog,
        handleBack,
        confirmExit,
        cancelExit,
        
        // Block Operations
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
        
        // Save
        handleSave,
        handleLessonUpdate,
    };
};
