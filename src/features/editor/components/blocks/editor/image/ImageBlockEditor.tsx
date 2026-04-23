import React from "react";
import { Block } from "@/types/course";
import { ImageMediaEditor } from "../common/ImageMediaEditor";
import { useBlockMedia } from "@/features/editor/api/useBlockMedia";

interface ImageBlockEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  onOpenImageLibrary: () => void;
}

const ImageBlockEditor: React.FC<ImageBlockEditorProps> = ({
  block,
  onBlockUpdate,
  onOpenImageLibrary,
}) => {
  const { getAiState, updateAiState, handleGenerateAiImage } = useBlockMedia();
  const aiState = getAiState("image-block");

  return (
    <ImageMediaEditor
      currentImageUrl={block.content.url || ""}
      alt={block.content.alt || ""}
      onAltChange={(val) =>
        onBlockUpdate({
          ...block,
          content: { ...block.content, alt: val },
        })
      }
      onOpenLibrary={onOpenImageLibrary}
      aiState={aiState}
      onUpdateAiState={(updates) => updateAiState("image-block", updates)}
      onGenerateAiImage={() => handleGenerateAiImage("image-block")}
      onSaveAiImage={() => {
        // Saving AI image logic
      }}
      onRemoveImage={() => 
        onBlockUpdate({
          ...block,
          content: { ...block.content, url: "", fileId: "" },
        })
      }
    />
  );
};

export default ImageBlockEditor;
