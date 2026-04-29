import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { ImageMediaEditor } from "../common/ImageMediaEditor";
import { useBlockMedia } from "@/features/editor/api/useBlockMedia";
import { saveAiGeneratedImage } from "@/features/file-library/api/files.api";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";

interface QuoteEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  onOpenImageLibrary: () => void;
}

const QuoteEditor: React.FC<QuoteEditorProps> = ({
  block,
  onBlockUpdate,
  onOpenImageLibrary,
}) => {
  const { getAiState, updateAiState, handleGenerateAiImage } = useBlockMedia();
  const { toast } = useToast();
  const aiState = getAiState("author-image");

  const handleSaveAiImage = async () => {
    if (!aiState.selectedImage) return;

    updateAiState("author-image", { isSaving: true });
    try {
      const uploaded = await saveAiGeneratedImage(
        aiState.selectedImage,
        aiState.prompt,
        aiState.sessionId || ""
      );
      const finalUrl = uploaded.url || aiState.selectedImage;

      onBlockUpdate({
        ...block,
        content: {
          ...block.content,
          image: {
            ...(block.content.image || {}),
            url: finalUrl,
            fileId: uploaded.fileId || uploaded.id,
          },
        },
      });

      toast({
        title: "Image Saved",
        description: "AI image saved and applied successfully.",
      });
    } catch (error) {
      console.error("Failed to save AI image:", error);
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: "Could not save the AI image.",
      });
    } finally {
      updateAiState("author-image", { isSaving: false });
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden p-4 space-y-6">
        <div className="space-y-2">
          <Label htmlFor="quote-author" className="text-xs font-bold uppercase tracking-tight text-muted-foreground required">Author</Label>
          <Input
            id="quote-author"
            value={block.content.author}
            onChange={(e) =>
              onBlockUpdate({
                ...block,
                content: { ...block.content, author: e.target.value },
              })
            }
            placeholder="Steve Jobs"
            className="h-10 border-primary/10 focus-visible:ring-primary/20 font-medium"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="quote-text" className="text-xs font-bold uppercase tracking-tight text-muted-foreground required">Quote Text</Label>
          <Textarea
            id="quote-text"
            value={block.content.text}
            onChange={(e) =>
              onBlockUpdate({
                ...block,
                content: { ...block.content, text: e.target.value },
              })
            }
            rows={4}
            placeholder='"Design is not just what it looks like and feels like. Design is how it works."'
            className="resize-none border-primary/10 focus-visible:ring-primary/20 text-lg italic"
          />
        </div>

        <div className="pt-4 border-t space-y-4">
          <Label className="text-xs font-bold uppercase tracking-tight text-muted-foreground">Author Image</Label>
          <ImageMediaEditor
            currentImageUrl={block.content.image?.url || ""}
            alt={block.content.image?.alt || ""}
            isCircular={true}
            onAltChange={(val) =>
              onBlockUpdate({
                ...block,
                content: {
                  ...block.content,
                  image: { ...(block.content.image || {}), alt: val },
                },
              })
            }
            onOpenLibrary={onOpenImageLibrary}
            aiState={aiState}
            onUpdateAiState={(updates) => updateAiState("author-image", updates)}
            onGenerateAiImage={() => {
              if (block.content.text && !aiState.prompt) {
                updateAiState("author-image", { prompt: `An artistic professional portrait of an author inspired by the quote: "${block.content.text}"` });
              }
              handleGenerateAiImage("author-image");
            }}
            onSaveAiImage={handleSaveAiImage}
            onRemoveImage={block.content.image?.url ? () =>
              onBlockUpdate({
                ...block,
                content: { ...block.content, image: undefined },
              })
              : undefined}
          />
        </div>
      </div>
    </div>
  );
};

export default QuoteEditor;
