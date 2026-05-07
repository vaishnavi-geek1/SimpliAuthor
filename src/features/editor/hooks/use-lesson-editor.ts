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
            const payload = lesson.blocks.map((b, idx) => makeBlockPayload(b, idx + 1));
            
            const hasServerIds = lesson.blocks.every(b => (b as any).serverId);
            if (hasServerIds) {
                await onUpdateBlocks(payload);
            } else {
                await onSaveBlocks(payload);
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
