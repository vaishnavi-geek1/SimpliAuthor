import React from "react";
import { Block } from "@/types/course";
import { VideoMediaEditor } from "../common/VideoMediaEditor";

interface VideoEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  onOpenVideoLibrary: () => void;
  isLoading: boolean;
  aiPrompt: string;
  onAiPromptChange: (v: string) => void;
  onGenerateAiVideo: () => void;
}

const VideoEditor: React.FC<VideoEditorProps> = ({
  block,
  onBlockUpdate,
  onOpenVideoLibrary,
  isLoading,
  aiPrompt,
  onAiPromptChange,
  onGenerateAiVideo,
}) => {
  return (
    <VideoMediaEditor
      currentVideoUrl={block.content.video?.url || ""}
      onOpenLibrary={onOpenVideoLibrary}
      aiPrompt={aiPrompt}
      onAiPromptChange={onAiPromptChange}
      onGenerateAiVideo={onGenerateAiVideo}
      isLoading={isLoading}
      onRemoveVideo={() => 
        onBlockUpdate({
          ...block,
          content: { ...block.content, video: undefined },
        })
      }
    />
  );
};

export default VideoEditor;
