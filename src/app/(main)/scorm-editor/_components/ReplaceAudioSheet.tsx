import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useUploadScormEditorMedia } from "@/hooks/use-scorm";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Music, RefreshCw, UploadCloud } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import AuthAudio from "./AuthAudio";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/utils";

const ACCEPTED_MIME = ["audio/mpeg", "audio/wav", "audio/mp3", "audio/ogg"];

export default function ReplaceAudioSheet({
  sessionId,
  target,
  onClose,
  onSuccess,
}: {
  sessionId: string;
  target: { id: string; name: string; mediaId: string } | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { mutateAsync: uploadMedia, isPending } = useUploadScormEditorMedia();

  const reset = useCallback(() => {
    setSelectedFile(null);
    setFileError(null);
  }, []);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const handleFileSelect = useCallback((file: File) => {
    setFileError(null);
    if (!ACCEPTED_MIME.includes(file.type)) {
      setFileError("Only MP3, WAV, and OGG files are accepted.");
      return;
    }
    setSelectedFile(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const file = e.dataTransfer.files?.[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  const handleConfirm = useCallback(async () => {
    if (!selectedFile || !target || !sessionId) return;

    try {
      await uploadMedia({
        sessionId,
        mediaId: target.mediaId,
        file: selectedFile,
      });
      toast({
        title: "Audio replaced",
        description: `${target.name} has been updated.`,
      });
      handleClose();
      onSuccess();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload failed.";
      toast({ variant: "destructive", title: "Upload failed", description: msg });
    }
  }, [selectedFile, target, sessionId, uploadMedia, handleClose, onSuccess, toast]);

  return (
    <Sheet open={!!target} onOpenChange={(open) => !open && handleClose()}>
      <SheetContent className="sm:max-w-md flex flex-col overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" /> Replace Audio
          </SheetTitle>
          <SheetDescription>
            Upload a replacement for <span className="font-medium text-foreground">{target?.name}</span>.
            Accepted formats: MP3, WAV, OGG.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 py-6 space-y-5">
          {/* Current audio preview */}
          {target && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">Current Audio</p>
              <div className="rounded-md border bg-muted p-4">
                <AuthAudio
                  src={`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/scorm/editor/sessions/${sessionId}/media/serve?mediaId=${encodeURIComponent(
                    target.mediaId
                  )}`}
                />
              </div>
            </div>
          )}

          {/* New Audio Selection - Drop Zone */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">New Audio File</p>
            <div
              role="button"
              tabIndex={0}
              className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 cursor-pointer transition-colors
                ${
                  fileError
                    ? "border-destructive bg-destructive/5"
                    : "border-border hover:border-primary/50 hover:bg-muted/40"
                }`}
              onClick={() => replaceInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onKeyDown={(e) =>
                e.key === "Enter" && replaceInputRef.current?.click()
              }
            >
              {selectedFile ? (
                <>
                  <Music className="h-8 w-8 text-primary" />
                  <p className="text-sm font-medium text-center">{selectedFile.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(selectedFile.size)}</p>
                </>
              ) : (
                <>
                  <UploadCloud className="h-8 w-8 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground text-center">
                    Drag &amp; drop or <span className="text-primary font-medium">click to browse</span>
                  </p>
                  <p className="text-xs text-muted-foreground/70">MP3, WAV, OGG only</p>
                </>
              )}
            </div>
            <input
              ref={replaceInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileSelect(f);
                e.target.value = "";
              }}
            />
            {fileError && (
              <p className="mt-1 text-xs text-destructive" role="alert">
                {fileError}
              </p>
            )}
          </div>
        </div>

        <SheetFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!selectedFile || !!fileError || isPending}
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isPending ? "Uploading…" : "Replace Audio"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
