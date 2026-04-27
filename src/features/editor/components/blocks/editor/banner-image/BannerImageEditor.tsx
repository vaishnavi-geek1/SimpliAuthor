"use client";
import React from "react";
import { Block } from "@/types/course";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface BannerImageEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  onOpenImageLibrary: (target?: any) => void;
  renderImageEditor?: (opts: any) => React.ReactNode;
  showErrors?: boolean;
}

const BannerImageEditor: React.FC<BannerImageEditorProps> = ({
  block,
  onBlockUpdate,
  renderImageEditor,
  showErrors = false,
}) => {
  const content = block.content || { image: { altText: "", fileId: "", url: "" }, caption: "" };
  const image = content.image || { altText: "", fileId: "", url: "" };

  const updateContent = (updates: any) => {
    onBlockUpdate({
      ...block,
      content: { ...content, ...updates },
    });
  };

  const updateImage = (imageUpdates: any) => {
    updateContent({
      image: { ...image, ...imageUpdates },
    });
  };

  return (
    <div className="space-y-6">
      {renderImageEditor && renderImageEditor({
        field: "image",
        label: "Image",
        alt: image.altText || "",
        onAltChange: (val: string) => updateImage({ altText: val }),
        required: true,
        showErrors: showErrors
      })}

      <div className="space-y-2 pt-2 border-t">
        <Label htmlFor="caption" className="text-xs font-bold uppercase tracking-tight text-muted-foreground">Caption (Optional)</Label>
        <Input
          id="caption"
          placeholder="Enter caption..."
          value={content.caption || ""}
          onChange={(e) => updateContent({ caption: e.target.value })}
          className="bg-muted/50 border-none focus-visible:ring-1 focus-visible:ring-primary h-10"
        />
      </div>
    </div>
  );
};

export default BannerImageEditor;
