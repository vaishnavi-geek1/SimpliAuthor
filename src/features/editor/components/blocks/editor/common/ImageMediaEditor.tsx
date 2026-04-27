import React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Library, Sparkles, Loader2, CheckCircle2, Trash2 } from "lucide-react";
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
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-2">
              <Label>Count</Label>
              <Select
                value={aiState.numImages || "1"}
                onValueChange={(val) => onUpdateAiState({ numImages: val })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1</SelectItem>
                  <SelectItem value="2">2</SelectItem>
                  <SelectItem value="3">3</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Size</Label>
              <Select
                value={aiState.size}
                onValueChange={(val: any) => onUpdateAiState({ size: val })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="256x256">256x256</SelectItem>
                  <SelectItem value="512x512">512x512</SelectItem>
                  <SelectItem value="1024x1024">1024x1024</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button
            variant="secondary"
            type="button"
            className="w-full"
            onClick={onGenerateAiImage}
            disabled={aiState.isGenerating || !aiState.prompt.trim()}
          >
            {aiState.isGenerating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            {aiState.isGenerating ? "Generating..." : "Generate Images"}
          </Button>

          {aiState.generatedImages.length > 0 && (
            <div className="grid grid-cols-2 gap-2 mt-2">
              {aiState.generatedImages.map((url, idx) => (
                <div
                  key={idx}
                  className={`relative aspect-square cursor-pointer rounded-md overflow-hidden border-2 transition-all group/gen ${
                    aiState.selectedImage === url ? "border-primary ring-2 ring-primary ring-offset-2" : "border-transparent"
                  }`}
                  onClick={() => onUpdateAiState({ selectedImage: url })}
                >
                  <Image src={url} alt="Generated" className="object-cover w-full h-full" fill unoptimized />
                  
                  {/* Integrated Save/Insert Button */}
                  {aiState.selectedImage === url && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[1px] transition-all">
                       <Button 
                         size="sm" 
                         className="h-8 px-2 text-[10px] gap-1" 
                         onClick={(e) => {
                           e.stopPropagation();
                           onSaveAiImage();
                         }}
                         disabled={aiState.isSaving}
                       >
                         {aiState.isSaving ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3 w-3" />}
                         {aiState.isSaving ? "Saving..." : "Insert"}
                       </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <div className="space-y-2">
        <Label className="text-[10px] font-bold uppercase tracking-tight text-muted-foreground">Alt Text</Label>
        <Input
          value={alt}
          onChange={(e) => onAltChange(e.target.value)}
          placeholder="Descriptive text for accessibility"
          className="h-9 border-primary/10 focus-visible:ring-primary/20"
        />
      </div>
    </div>
  );
};
