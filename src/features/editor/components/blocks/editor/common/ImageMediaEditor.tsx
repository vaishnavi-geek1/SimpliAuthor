import React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Library, Sparkles, Loader2, CheckCircle2, Trash2, ImageIcon } from "lucide-react";
import { AiImageState } from "@/features/editor/api/useBlockMedia";
import { cn } from "@/lib/utils";

interface ImageMediaEditorProps {
  currentImageUrl: string;
  alt: string;
  onAltChange: (val: string) => void;
  onOpenLibrary: () => void;
  aiState: AiImageState;
  onUpdateAiState: (updates: Partial<AiImageState>) => void;
  onGenerateAiImage: () => void;
  onSaveAiImage: () => void;
  onRemoveImage?: () => void;
  label?: string;
  isCircular?: boolean;
}

export const ImageMediaEditor: React.FC<ImageMediaEditorProps> = ({
  currentImageUrl,
  alt,
  onAltChange,
  onOpenLibrary,
  aiState,
  onUpdateAiState,
  onGenerateAiImage,
  onSaveAiImage,
  onRemoveImage,
  label = "Image",
  isCircular = false,
}) => {
  return (
    <div className="space-y-4">
      {currentImageUrl && (
        <div className="space-y-2">
          <Label>{label}</Label>
          <div className={cn(
            "relative overflow-hidden border bg-muted group mt-2",
            isCircular ? "w-32 h-32 rounded-full aspect-square mx-auto" : "w-full aspect-video rounded-md"
          )}>
            <Image
              src={currentImageUrl}
              alt={alt || "Preview"}
              className={cn("w-full h-full", isCircular ? "object-cover" : "object-contain")}
              fill
              unoptimized
            />
            {onRemoveImage && (
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={onRemoveImage}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      )}

      <Tabs defaultValue="upload" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upload">Library</TabsTrigger>
          <TabsTrigger value="generate">Generate Image</TabsTrigger>
        </TabsList>
        <TabsContent value="upload" className="pt-2">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={onOpenLibrary}
          >
            <Library className="mr-2 h-4 w-4" />
            Choose from Library
          </Button>
        </TabsContent>
        <TabsContent value="generate" className="space-y-3 pt-2">
          <div className="space-y-2">
            <Label>Prompt</Label>
            <Textarea
              placeholder="Describe the image..."
              value={aiState.prompt}
              onChange={(e) => onUpdateAiState({ prompt: e.target.value })}
              rows={2}
            />
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Dimension</Label>
              <Select
                value={aiState.size}
                onValueChange={(val: any) => onUpdateAiState({ size: val })}
              >
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="Select dimension" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="256x256">256 x 256 px</SelectItem>
                  <SelectItem value="512x512">512 x 512 px</SelectItem>
                  <SelectItem value="1024x1024">1024 x 1024 px</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              variant="default"
              type="button"
              className="w-full bg-[#0070c1] hover:bg-[#005fa3] h-10 font-semibold"
              onClick={onGenerateAiImage}
              disabled={aiState.isGenerating || !aiState.prompt.trim()}
            >
              {aiState.isGenerating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              {aiState.isGenerating ? "Generating..." : aiState.generatedImages.length > 0 ? "Regenerate with AI" : "Generate with AI"}
            </Button>

            {aiState.generatedImages.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 mt-2">
                {aiState.generatedImages.map((imgUrl, idx) => {
                  const safeUrl = typeof imgUrl === 'string' ? imgUrl : (imgUrl as any)?.url;
                  if (!safeUrl) return null;
                  const isSelected = aiState.selectedImage === safeUrl;

                  return (
                    <div
                      key={idx}
                      className={cn(
                        "relative aspect-square cursor-pointer rounded-xl overflow-hidden border-[3px] transition-all",
                        isSelected ? "border-[#a855f7] ring-2 ring-[#a855f7]/20" : "border-transparent hover:border-muted"
                      )}
                      onClick={() => onUpdateAiState({ selectedImage: safeUrl })}
                    >
                      <Image
                        src={safeUrl}
                        alt={`Generated ${idx + 1}`}
                        className="object-cover"
                        fill
                        unoptimized
                      />

                      {isSelected && (
                        <div className="absolute top-2 right-2 bg-[#a855f7] text-white rounded-full p-0.5 shadow-md">
                          <CheckCircle2 className="h-3.5 w-3.5 fill-current" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              !aiState.isGenerating && aiState.prompt && (
                <div className="p-8 border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-muted-foreground bg-muted/30">
                  <ImageIcon className="h-8 w-8 mb-2 opacity-20" />
                  <p className="text-xs">No images generated yet.</p>
                </div>
              )
            )}

            <Button
              variant="default"
              className="w-full bg-[#0070c1] hover:bg-[#005fa3] h-12 text-base font-bold mt-2"
              onClick={onSaveAiImage}
              disabled={!aiState.selectedImage || aiState.isSaving}
            >
              {aiState.isSaving ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Inserting...
                </>
              ) : (
                "Insert Image"
              )}
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {(currentImageUrl || aiState.selectedImage) && (
        <div className="space-y-2 pt-2">
          <Label className="text-sm font-semibold flex items-center gap-1">
            Alt Text <span className="text-red-500">*</span>
          </Label>
          <Input
            value={alt}
            onChange={(e) => onAltChange(e.target.value)}
            placeholder="Descriptive text for the image"
            className="h-10 border-primary/10 focus-visible:ring-[#a855f7]/50"
          />
        </div>
      )}
    </div>
  );
};

export default ImageMediaEditor;
