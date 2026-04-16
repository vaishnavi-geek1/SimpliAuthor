import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { ImageMediaEditor } from "../common/ImageMediaEditor";
import { useBlockMedia } from "@/hooks/useBlockMedia";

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
  const aiState = getAiState("author-image");

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-md border p-4 bg-muted/30">
        <Label className="font-semibold">Author Image</Label>
        <ImageMediaEditor
          currentImageUrl={block.content.image?.url || ""}
          alt={block.content.image?.alt || ""}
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
          onGenerateAiImage={() => handleGenerateAiImage("author-image")}
          onSaveAiImage={() => {
            // Logic for saving AI image to block content
            // Usually involves a file service call, similar to BlockEditor logic
          }}
          onRemoveImage={block.content.image?.url ? () => 
            onBlockUpdate({
              ...block,
              content: { ...block.content, image: undefined },
            })
          : undefined}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="quote-text" className="required">Quote Text</Label>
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
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="quote-author">Author</Label>
        <Textarea
          id="quote-author"
          value={block.content.author}
          onChange={(e) =>
            onBlockUpdate({
              ...block,
              content: { ...block.content, author: e.target.value },
            })
          }
          placeholder="Steve Jobs"
          rows={1}
        />
      </div>
    </div>
  );
};

export default QuoteEditor;
