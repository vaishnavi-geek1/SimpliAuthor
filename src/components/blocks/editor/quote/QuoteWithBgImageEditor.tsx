import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ImageMediaEditor } from "../common/ImageMediaEditor";
import { useBlockMedia } from "@/hooks/useBlockMedia";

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

  const handleUpdate = (updates: any) => {
    onBlockUpdate({
      ...block,
      content: { ...block.content, ...updates },
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-md border p-4 bg-muted/30">
        <h4 className="text-sm font-semibold text-primary">Content</h4>
        <div className="space-y-2">
          <Label htmlFor="quote-text" className="required">Quote Text</Label>
          <Textarea
            id="quote-text"
            value={block.content.quote || ""}
            onChange={(e) => handleUpdate({ quote: e.target.value })}
            rows={3}
            placeholder='"The best way to predict the future is to create it."'
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="quote-author">Author Name</Label>
          <Input
            id="quote-author"
            value={block.content.author || ""}
            onChange={(e) => handleUpdate({ author: e.target.value })}
            placeholder="Peter Drucker"
          />
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="space-y-4 rounded-md border p-4 bg-muted/10">
          <h4 className="text-sm font-semibold text-primary">Author Avatar</h4>
          <ImageMediaEditor
            currentImageUrl={block.content.avatar?.url || ""}
            alt={block.content.author || "Avatar"}
            onAltChange={(val) => handleUpdate({ avatar: { ...block.content.avatar, alt: val } })}
            onOpenLibrary={() => onOpenImageLibrary({ type: "avatar" })}
            aiState={getAiState("avatar")}
            onUpdateAiState={(updates) => updateAiState("avatar", updates)}
            onGenerateAiImage={() => handleGenerateAiImage("avatar")}
            onSaveAiImage={() => { }} // Controlled by parent if needed, but here we can handle internal
            onRemoveImage={() => handleUpdate({ avatar: { url: "", fileId: null } })}
          />
        </div>

        <div className="space-y-4 rounded-md border p-4 bg-muted/10">
          <h4 className="text-sm font-semibold text-primary">Background Image</h4>
          <ImageMediaEditor
            currentImageUrl={block.content.bgImage?.url || ""}
            alt="Background"
            onAltChange={() => { }}
            onOpenLibrary={() => onOpenImageLibrary({ type: "bgImage" })}
            aiState={getAiState("background")}
            onUpdateAiState={(updates) => updateAiState("background", updates)}
            onGenerateAiImage={() => handleGenerateAiImage("background")}
            onSaveAiImage={() => { }}
            onRemoveImage={() => handleUpdate({ bgImage: { url: "", fileId: null } })}
          />
        </div>
      </div>
    </div>
  );
};

export default QuoteWithBgImageEditor;
