import React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Library, Sparkles, Loader2, Trash2 } from "lucide-react";

interface VideoMediaEditorProps {
  currentVideoUrl: string;
  onOpenLibrary: () => void;
  aiPrompt: string;
  onAiPromptChange: (v: string) => void;
  onGenerateAiVideo: () => void;
  isLoading: boolean;
  onRemoveVideo?: () => void;
  label?: string;
}

export const VideoMediaEditor: React.FC<VideoMediaEditorProps> = ({
  currentVideoUrl,
  onOpenLibrary,
  aiPrompt,
  onAiPromptChange,
  onGenerateAiVideo,
  isLoading,
  onRemoveVideo,
  label = "Video",
}) => {
  return (
    <div className="space-y-4">
      {currentVideoUrl && (
        <div className="space-y-2">
          <Label>{label} Preview</Label>
          <div className="relative w-full aspect-video rounded-md overflow-hidden border bg-muted group">
            <video
              src={currentVideoUrl}
              controls
              className="w-full h-full object-contain"
            />
            {onRemoveVideo && (
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={onRemoveVideo}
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
          <TabsTrigger value="generate">Generate Video</TabsTrigger>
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
            <Label>Description</Label>
            <Textarea
              placeholder="Describe the video you want to generate..."
              rows={3}
              value={aiPrompt}
              onChange={(e) => onAiPromptChange(e.target.value)}
            />
          </div>
          <Button
            variant="secondary"
            type="button"
            className="w-full"
            onClick={onGenerateAiVideo}
            disabled={isLoading || !aiPrompt.trim()}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            {isLoading ? "Generating..." : "Generate Video"}
          </Button>
          <p className="text-xs text-muted-foreground text-center">
            AI Video generation is currently in experimental phase.
          </p>
        </TabsContent>
      </Tabs>
    </div>
  );
};
