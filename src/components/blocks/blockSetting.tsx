import { Block, Lesson } from "@/types/course";
import BlockEditor from "./blockEditor";


export default function BlockSettings({
    lesson,
    block,
    onBlockUpdate,
    onLessonUpdate,
    onUploadingChange,
  }: {
    lesson: Lesson | null;
    block: Block | null;
    onBlockUpdate: (updatedBlock: Block) => void;
    onLessonUpdate: (updatedLesson: Lesson) => void;
    onUploadingChange?: (isUploading: boolean) => void;
  }) {
    if (!lesson) {
      return (
        <div className="hidden w-96 flex-col gap-4 bg-card p-4 lg:flex">
          <h2 className="text-xl font-semibold">Block Settings</h2>
          <div className="flex-1 rounded-md border border-dashed flex items-center justify-center">
            <p className="text-sm text-muted-foreground">Loading...</p>
          </div>
        </div>
      );
    }
  
    return (
      <div className="w-full lg:w-96 flex-shrink-0 flex-col gap-4 bg-card p-4 flex">
        <h2 className="text-xl font-semibold">Block Settings</h2>
        {block ? (
          <BlockEditor
            lesson={lesson}
            block={block}
            onBlockUpdate={onBlockUpdate}
            onLessonUpdate={onLessonUpdate}
            onUploadingChange={onUploadingChange}
          />
        ) : (
          <div className="flex-1 rounded-md border border-dashed flex items-center justify-center">
            <p className="text-sm text-muted-foreground">
              Select a block to edit
            </p>
          </div>
        )}
      </div>
    );
  }