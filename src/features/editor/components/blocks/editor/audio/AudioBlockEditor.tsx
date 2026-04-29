import React from "react";
import { Block } from "@/types/course";
import { AudioMediaEditor } from "../common/AudioMediaEditor";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import RichTextEditor from "@/components/ui/rich-text-editor";

interface AudioBlockEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  onOpenAudioLibrary: () => void;
}

const AudioBlockEditor: React.FC<AudioBlockEditorProps> = ({
  block,
  onBlockUpdate,
  onOpenAudioLibrary,
}) => {
  return (
    <div className="space-y-6">
      <AudioMediaEditor
        currentAudioUrl={block.content.url || ""}
        onOpenLibrary={onOpenAudioLibrary}
        name={block.content.title || "Audio"}
        onRemoveAudio={() => 
          onBlockUpdate({
            ...block,
            content: { ...block.content, url: "", fileId: "" },
          })
        }
      />

      <div className="space-y-4 pt-4 border-t">
        <div className="space-y-2">
          <Label className="text-sm font-semibold">Title (Optional)</Label>
          <Input
            value={block.content.title || ""}
            onChange={(e) => 
              onBlockUpdate({
                ...block,
                content: { ...block.content, title: e.target.value }
              })
            }
            placeholder="Enter audio title..."
            className="bg-white"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-semibold">Supporting Text (Optional)</Label>
          <div className="bg-white rounded-md border min-h-[100px]">
             <RichTextEditor
               content={block.content.caption || ""}
               onChange={(val) => 
                 onBlockUpdate({
                   ...block,
                   content: { ...block.content, caption: val }
                 })
               }
               placeholder="Add a caption or supporting text..."
             />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AudioBlockEditor;
