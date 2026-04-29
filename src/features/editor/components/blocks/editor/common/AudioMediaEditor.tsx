import React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Music, Trash2 } from "lucide-react";
import { LibraryAudioPlayer } from "@/features/file-library/components/LibraryAudioPlayer";

interface AudioMediaEditorProps {
  currentAudioUrl: string;
  onOpenLibrary: () => void;
  onRemoveAudio?: () => void;
  label?: string;
  name?: string;
}

export const AudioMediaEditor: React.FC<AudioMediaEditorProps> = ({
  currentAudioUrl,
  onOpenLibrary,
  onRemoveAudio,
  label = "Audio",
  name = "Audio Preview",
}) => {
  return (
    <div className="space-y-4">
      {currentAudioUrl && (
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label className="text-sm font-semibold">{label} Preview</Label>
            {onRemoveAudio && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={onRemoveAudio}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Remove
              </Button>
            )}
          </div>
          <div className="p-4 rounded-xl border bg-slate-50/50">
            <LibraryAudioPlayer url={currentAudioUrl} name={name} />
          </div>
        </div>
      )}

      <div className="space-y-3">
        {!currentAudioUrl && (
           <Label className="text-sm font-semibold">{label}</Label>
        )}
        <Button
          type="button"
          variant="outline"
          className="w-full h-24 border-dashed border-2 flex flex-col gap-2 hover:border-primary/50 hover:bg-primary/5 transition-all"
          onClick={onOpenLibrary}
        >
          <div className="bg-primary/10 p-2 rounded-full">
            <Music className="h-6 w-6 text-primary" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-sm">Select Audio Track</span>
            <span className="text-xs text-muted-foreground">Choose from your library or upload new</span>
          </div>
        </Button>
      </div>
    </div>
  );
};
