import React from "react";
import { Block } from "@/types/course";
import { ImageMediaEditor } from "../common/ImageMediaEditor";
import { useBlockMedia } from "@/features/editor/api/useBlockMedia";
import { saveAiGeneratedImage } from "@/features/file-library/api/files.api";
import { useToast } from "@/hooks/use-toast";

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
  const { toast } = useToast();
  const aiState = getAiState("image-block");

  const handleSaveAiImage = async () => {
    if (!aiState.selectedImage) return;

    updateAiState("image-block", { isSaving: true });
    try {
      const uploaded = await saveAiGeneratedImage(
        aiState.selectedImage,
        aiState.prompt,
        aiState.sessionId || ""
      );

      const finalUrl = uploaded.url || uploaded.fileUrl || aiState.selectedImage;

      onBlockUpdate({
        ...block,
        content: {
          ...block.content,
          url: finalUrl,
          fileId: uploaded.fileId || uploaded.id,
        },
      });

      toast({
        title: "Image Saved",
        description: "AI image applied to block successfully.",
      });
    } catch (error) {
      console.error("Save failed:", error);
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: "Could not apply AI image to block.",
      });
    } finally {
      updateAiState("image-block", { isSaving: false });
    }
  };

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
      onSaveAiImage={handleSaveAiImage}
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
