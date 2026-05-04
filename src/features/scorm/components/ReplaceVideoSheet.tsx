"use client";

import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { useUploadScormEditorMedia } from "@/features/scorm/api/use-scorm";
import { useToast } from "@/hooks/use-toast";
import { Loader2, UploadCloud } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import AuthVideo from "./AuthVideo";
import { Button } from "@/components/ui/button";

const ACCEPTED_MIME = ["video/mp4", "video/webm", "video/quicktime"];

function isAllowedVideoFile(file: File): boolean {
    if (ACCEPTED_MIME.includes(file.type)) return true;
    const lower = file.name.toLowerCase();
    return /\.(mp4|webm|mov)$/i.test(lower);
}

export default function ReplaceVideoSheet({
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
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [fileError, setFileError] = useState<string | null>(null);
    const replaceInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();
    const { mutateAsync: uploadMedia, isPending } = useUploadScormEditorMedia();

    const reset = useCallback(() => {
        setSelectedFile(null);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        setFileError(null);
    }, [previewUrl]);

    const handleClose = useCallback(() => {
        reset();
        onClose();
    }, [reset, onClose]);

    const handleFileSelect = useCallback(
        (file: File) => {
            setFileError(null);
            if (!file.type.startsWith("video/") || !isAllowedVideoFile(file)) {
                setFileError("Please select MP4, WebM, or MOV.");
                return;
            }
            setSelectedFile(file);
            if (previewUrl) URL.revokeObjectURL(previewUrl);
            setPreviewUrl(URL.createObjectURL(file));
        },
        [previewUrl]
    );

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
                title: "Video replaced",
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
                    <SheetTitle>Replace Video</SheetTitle>
                    <SheetDescription>
                        Upload a replacement for <span className="font-medium text-foreground">{target?.name}</span>.
                        Accepted formats: MP4, WebM, MOV.
                    </SheetDescription>
                </SheetHeader>

                <div className="flex-1 py-6 space-y-5">
                    {target && (
                        <div>
                            <p className="text-xs font-medium text-muted-foreground mb-2">Current Video</p>
                            <AuthVideo
                                src={`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/scorm/editor/sessions/${sessionId}/media/serve?mediaId=${encodeURIComponent(target.mediaId)}`}
                                compact={false}
                            />
                        </div>
                    )}

                    <div>
                        <p className="text-xs font-medium text-muted-foreground mb-2">New Video File</p>
                        <div
                            role="button"
                            tabIndex={0}
                            className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 cursor-pointer transition-colors
                ${fileError ? "border-destructive bg-destructive/5" : "border-border hover:border-primary/50 hover:bg-muted/40"}`}
                            onClick={() => replaceInputRef.current?.click()}
                            onDrop={handleDrop}
                            onDragOver={(e) => e.preventDefault()}
                            onKeyDown={(e) => e.key === "Enter" && replaceInputRef.current?.click()}
                        >
                            {previewUrl ? (
                                <video
                                    src={previewUrl}
                                    controls
                                    className="max-h-44 w-full rounded-md border bg-black object-contain"
                                    preload="metadata"
                                />
                            ) : (
                                <>
                                    <UploadCloud className="h-8 w-8 text-muted-foreground" />
                                    <p className="text-sm text-muted-foreground text-center">
                                        Drag &amp; drop or{" "}
                                        <span className="text-primary font-medium">click to browse</span>
                                    </p>
                                    <p className="text-xs text-muted-foreground/70">MP4, WebM, or MOV</p>
                                </>
                            )}
                        </div>
                        <input
                            ref={replaceInputRef}
                            type="file"
                            accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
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
                    <Button type="button" variant="outline" onClick={handleClose} disabled={isPending}>
                        Cancel
                    </Button>
                    <Button onClick={handleConfirm} disabled={!selectedFile || !!fileError || isPending}>
                        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isPending ? "Uploading…" : "Replace Video"}
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
