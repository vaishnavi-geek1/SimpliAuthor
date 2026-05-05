import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ImageMediaEditor } from "../common/ImageMediaEditor";
import { useBlockMedia } from "@/features/editor/api/useBlockMedia";
import { saveAiGeneratedImage } from "@/features/file-library/api/files.api";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

interface QuoteWithBgImageEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  onOpenImageLibrary: (target: any) => void;
}

const QuoteWithBgImageEditor: React.FC<QuoteWithBgImageEditorProps> = ({
  block,
  onBlockUpdate,
  onOpenImageLibrary,
}) => {
  const { getAiState, updateAiState, handleGenerateAiImage } = useBlockMedia();
  const { toast } = useToast();

  const handleUpdate = (updates: any) => {
    onBlockUpdate({
      ...block,
      content: { ...block.content, ...updates },
    });
  };

  const handleSaveAiImage = async (field: "avatar" | "background") => {
    const aiField = field === "avatar" ? "avatar" : "background";
    const state = getAiState(aiField);
    if (!state.selectedImage) return;

    updateAiState(aiField, { isSaving: true });
    try {
      const uploaded = await saveAiGeneratedImage(
        state.selectedImage,
        state.prompt,
        state.sessionId || ""
      );
      const finalUrl = uploaded.url || state.selectedImage;

      if (field === "avatar") {
        handleUpdate({
          avatar: {
            ...(block.content.avatar || {}),
            url: finalUrl,
            fileId: uploaded.fileId || uploaded.id,
          },
        });
      } else {
        handleUpdate({
          backgroundImage: {
            ...(block.content.backgroundImage || {}),
            url: finalUrl,
            fileId: uploaded.fileId || uploaded.id,
          },
        });
      }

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
      updateAiState(aiField, { isSaving: false });
    }
  };

  const overlay = block.content.overlay || { type: "DARK", opacity: 0.5 };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="quote-author" className="required">Author Name</Label>
          <Input
            id="quote-author"
            value={block.content.authorName || ""}
            onChange={(e) => handleUpdate({ authorName: e.target.value })}
            placeholder="Peter Drucker"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="quote-text" className="required">Quote Text</Label>
          <Textarea
            id="quote-text"
            value={block.content.quoteText || ""}
            onChange={(e) => handleUpdate({ quoteText: e.target.value })}
            rows={3}
            placeholder='"The best way to predict the future is to create it."'
          />
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="space-y-4">
          <h4 className="text-sm font-semibold text-primary">Author Avatar</h4>
          <ImageMediaEditor
            currentImageUrl={block.content.avatar?.url || ""}
            alt={block.content.avatar?.altText || ""}
            isCircular={true}
            onAltChange={(val) => handleUpdate({ avatar: { ...block.content.avatar, altText: val } })}
            onOpenLibrary={() => onOpenImageLibrary({ type: "avatar" })}
            aiState={getAiState("avatar")}
            onUpdateAiState={(updates) => updateAiState("avatar", updates)}
            onGenerateAiImage={() => handleGenerateAiImage("avatar")}
            onSaveAiImage={() => handleSaveAiImage("avatar")}
          // onRemoveImage={() => handleUpdate({ avatar: { url: "", fileId: null, altText: "" } })}
          />
          {block.content.avatar?.url ? (
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-destructive"
              onClick={() =>
                onBlockUpdate({
                  ...block,
                  content: { ...block.content, image: undefined },
                })
              }
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Remove Image
            </Button>
          ) : null}
        </div>

        <div className="space-y-4">
          <h4 className="text-sm font-semibold text-primary">Background Image</h4>
          <ImageMediaEditor
            currentImageUrl={block.content.backgroundImage?.url || ""}
            alt={block.content.backgroundImage?.altText || ""}
            onAltChange={(val) => handleUpdate({ backgroundImage: { ...block.content.backgroundImage, altText: val } })}
            onOpenLibrary={() => onOpenImageLibrary({ type: "bgImage" })}
            aiState={getAiState("background")}
            onUpdateAiState={(updates) => updateAiState("background", updates)}
            onGenerateAiImage={() => handleGenerateAiImage("background")}
            onSaveAiImage={() => handleSaveAiImage("background")}
          // onRemoveImage={() => handleUpdate({ backgroundImage: { url: "", fileId: null, altText: "" } })}
          />
          {block.content.backgroundImage?.url ? (
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-destructive"
              onClick={() =>
                onBlockUpdate({
                  ...block,
                  content: { ...block.content, backgroundImage: undefined },
                })
              }
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Remove Background Image
            </Button>
          ) : null}
        </div>

        <div className="space-y-4">
          <h4 className="text-sm font-semibold text-primary">Overlay Settings</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Overlay Type</Label>
              <Select
                value={overlay.type}
                onValueChange={(val) => handleUpdate({ overlay: { ...overlay, type: val } })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DARK">Dark</SelectItem>
                  <SelectItem value="LIGHT">Light</SelectItem>
                  <SelectItem value="COLOR">Color</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Opacity</Label>
                <span className="text-xs text-muted-foreground">{Math.round(overlay.opacity * 100)}%</span>
              </div>
              <Slider
                value={[overlay.opacity * 100]}
                min={0}
                max={100}
                step={1}
                onValueChange={(vals) => handleUpdate({ overlay: { ...overlay, opacity: vals[0] / 100 } })}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuoteWithBgImageEditor;
