import { Skeleton } from "@/components/ui/skeleton";
import EditorCanvas from "@/features/editor/components/blocks/editorCanvas";
import BlockSettings from "@/features/editor/components/blocks/blockSetting";
import { useModuleLessonsByCourseId } from "@/features/courses/api/use-courses";
import { useLessonById } from "@/features/courses/api/use-lessons";
import { useModuleById } from "@/features/courses/api/use-modules";
import { useLessonEditor } from "@/features/editor/hooks/use-lesson-editor";
import { EditorHeader } from "./EditorHeader";
import { EditorDialogs } from "./EditorDialogs";

export interface LessonEditorProps {
    lessonId: string;
    lessonTitle: string;
    breadcrumbs: { label: string; href?: string }[];
    backUrl: string;
    backLabel: string;
    previewUrl: string;
    serverBlocks: any[] | undefined;
    blocksLoading: boolean;
    isSaving: boolean;
    onSaveBlocks: (payload: any[]) => Promise<void>;
    onUpdateBlocks: (payload: any[]) => Promise<void>;
    onDeleteBlock: (serverId: string) => Promise<void>;
    isLessonTemplate?: boolean;
}

export default function LessonEditor(props: LessonEditorProps) {
    const {
        lessonId,
        lessonTitle,
        breadcrumbs,
        backLabel,
        previewUrl,
        isSaving,
        isLessonTemplate = false,
    } = props;

    const editor = useLessonEditor(props);

    // Contextual data for sidebar
    const { data: lessonMeta } = useLessonById(lessonId);
    const { data: module } = useModuleById(lessonMeta?.moduleId);
    const courseId = lessonMeta?.courseId || module?.courseId;
    const { data: moduleLessons } = useModuleLessonsByCourseId(courseId);

    if (editor.loading) {
        return (
            <div className="p-8">
                <Skeleton className="h-10 w-1/3" />
                <div className="mt-8 flex flex-col lg:flex-row gap-8">
                    <Skeleton className="flex-1 h-[600px]" />
                    <Skeleton className="w-full lg:w-96 h-[600px]" />
                </div>
            </div>
        );
    }

    if (!editor.lesson) {
        return null;
    }

    return (
        <div className="flex h-full flex-col">
            <EditorHeader
                lessonTitle={lessonTitle || editor.lesson.title}
                breadcrumbs={breadcrumbs}
                backLabel={backLabel}
                handleBack={editor.handleBack}
                handleSave={editor.handleSave}
                isBusy={editor.isBusy}
                isSaving={isSaving}
            />

            <main className="flex flex-1 flex-col lg:flex-row overflow-hidden p-4 md:p-6 gap-6">
                <div className="flex-1 flex flex-col">
                    <EditorCanvas
                        lesson={editor.lesson}
                        selectedBlockId={editor.selectedBlockId}
                        onSelectBlock={(id) => {
                            editor.setCheckpointSlideoutError(null);
                            editor.setSelectedBlockId(id);
                            editor.setIsSettingsOpen(true);
                        }}
                        onRemoveBlock={editor.handleRemoveBlock}
                        onAddBlock={editor.handleAddBlock}
                        onBlockUpdate={editor.handleBlockUpdate}
                        onSortEnd={editor.handleSortEnd}
                        loadingBlocks={editor.loadingBlocks}
                    />
                </div>

                <BlockSettings
                    lesson={editor.lesson}
                    block={editor.pendingBlock || (editor.selectedBlock as any)}
                    isOpen={editor.isSettingsOpen || !!editor.pendingBlock}
                    onOpenChange={(open: boolean) => {
                        if (!open) {
                            editor.setCheckpointSlideoutError(null);
                            if (editor.pendingBlock) {
                                editor.cancelAddBlock();
                            } else {
                                editor.setIsSettingsOpen(false);
                            }
                        } else {
                            editor.setCheckpointSlideoutError(null);
                            editor.setIsSettingsOpen(true);
                        }
                    }}
                    onBlockUpdate={editor.pendingBlock ? editor.confirmAddBlock : editor.handleBlockUpdate}
                    onLessonUpdate={editor.handleLessonUpdate}
                    onUploadingChange={editor.setIsUploading}
                    isPending={!!editor.pendingBlock}
                    pendingInsertIndex={editor.pendingBlockIndex}
                    moduleLessons={moduleLessons}
                    isLessonTemplate={isLessonTemplate}
                    externalValidationError={editor.checkpointSlideoutError}
                />

                <EditorDialogs
                    blockToDelete={editor.blockToDelete}
                    onCancelDelete={() => editor.setBlockToDelete(null)}
                    onConfirmDelete={editor.confirmDeleteBlock}
                    showExitDialog={editor.showExitDialog}
                    onCancelExit={editor.cancelExit}
                    onConfirmExit={editor.confirmExit}
                />
            </main>
        </div>
    );
}
